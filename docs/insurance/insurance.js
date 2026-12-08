'use strict';
const historyData = JSON.parse(document.getElementById('history-data').textContent);
const staffWageData = JSON.parse(document.getElementById('staff-wage-data').textContent);
const periodControl = document.getElementById('period');
const money = cents => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'}).format(cents / 100);
const signed = cents => (cents > 0 ? '+' : cents < 0 ? '−' : '') + money(Math.abs(cents));
function comparisonContent(year) {
  const scope = periodControl.value;
  const series = historyData[scope];
  const current = series[year];
  const prior = series[year - 1];
  const label = scope === 'fiscal' ? 'FY' : 'Jan–Nov ';
  let content = `<h3>${prior ? `${label}${year - 1} → ${label}${year}` : `${label}${year} baseline`}</h3>`;
  if (!prior) {
    content += `<p class="change-total">${money(current.net_expense_cents)}</p><p>First complete year in this comparison. The 2007 extract starts in September, so a comparable preceding year is unavailable.</p>`;
  } else {
    const delta = current.net_expense_cents - prior.net_expense_cents;
    const pct = prior.net_expense_cents ? Math.abs(delta / prior.net_expense_cents * 100).toFixed(1) : null;
    content += `<p class="change-total">${signed(delta)}</p><p>${pct === null ? 'Percentage change unavailable: prior total is zero.' : `${pct}% ${delta < 0 ? 'decrease' : delta > 0 ? 'increase' : 'change'} in recorded expenses.`}</p><p class="comparison-amounts">${money(prior.net_expense_cents)} → ${money(current.net_expense_cents)}</p>`;
  }
  const parts = [
    ['53100 · Gross debits', 'claims_debits_cents', 1],
    ['53100 · Credits (subtract)', 'claims_credits_cents', -1],
    ['53400 · Net expense', 'account_53400', 1],
    ['53200 · Net expense', 'account_53200', 1]
  ];
  content += `<div class="table-wrap"><table><caption>${prior ? 'What changed in the ledger' : 'Recorded account amounts'}</caption><thead><tr><th scope="col">Account component</th>${prior ? `<th scope="col">${year - 1}</th>` : ''}<th scope="col">${year}</th>${prior ? '<th scope="col">Effect on change</th>' : ''}</tr></thead><tbody>`;
  for (const [name, key, sign] of parts) {
    content += `<tr><th scope="row">${name}</th>${prior ? `<td data-label="${year - 1}">${money(sign * prior[key])}</td>` : ''}<td data-label="${year}">${money(sign * current[key])}</td>${prior ? `<td data-label="Effect on change">${signed(sign * (current[key] - prior[key]))}</td>` : ''}</tr>`;
  }
  content += `</tbody><tfoot><tr><th scope="row">Total net expense</th>${prior ? `<td data-label="${year - 1}">${money(prior.net_expense_cents)}</td>` : ''}<td data-label="${year}">${money(current.net_expense_cents)}</td>${prior ? `<td data-label="Total change">${signed(current.net_expense_cents - prior.net_expense_cents)}</td>` : ''}</tr></tfoot></table></div>`;
  content += `<p class="meta">Credits subtract from expense. Account codes are shown because their historical use needs confirmation.</p>`;
  const staffing = staffWageData.staffing[year];
  content += '<h3 class="staff-cost-heading">Staffing and cost reference</h3><div class="table-wrap"><table><thead><tr><th scope="col">Staffing measure</th><th scope="col">Count</th><th scope="col">Insurance expense ÷ count</th></tr></thead><tbody>';
  staffing.forEach(row => {content += `<tr><th scope="row">${row.basis}</th><td data-label="Count">${row.count}</td><td data-label="Insurance expense ÷ count">${money(current.net_expense_cents / row.count)}</td></tr>`;});
  content += '</tbody></table></div><p class="meta">This ratio uses the selected expense period. It is not cost per insured person. The staffing count is an annual budget reference, not average enrollment.</p>';
  if (year === 2024) content += '<p class="meta">The two 2024 staffing sources disagree. Neither is substituted for the other.</p>';
  content += `<p><strong>Full FY${year} recorded wages:</strong> ${money(staffWageData.wages[year])}, including overtime and excluding benefits. <a href="#source-staffing">Sources and definitions</a></p>`;
  return content;
}
function updateYears() {
  const series = historyData[periodControl.value];
  const peak = Math.max(...Object.values(series).map(row => row.net_expense_cents));
  document.getElementById('period-note').textContent = periodControl.value === 'fiscal'
    ? 'Fiscal years end September 30: FY2026 covers October 1, 2025–September 30, 2026. Calendar 2026 is incomplete.'
    : 'January 1–November 30 in each calendar year. These are 11-month totals, not full-year totals or annualized estimates.';
  document.querySelectorAll('.year-accordion').forEach(item => {
    const year = Number(item.dataset.year);
    const value = series[year].net_expense_cents;
    item.querySelector('summary strong').textContent = money(value);
    item.querySelector('.history-track span').style.width = `${value / peak * 100}%`;
    item.querySelector('.year-comparison').innerHTML = comparisonContent(year);
  });
}
document.querySelectorAll('.year-accordion').forEach(item => item.addEventListener('toggle', () => {
  item.querySelector('.accordion-mark').textContent = item.open ? '−' : '+';
  if (item.open) document.querySelectorAll('.year-accordion').forEach(other => { if (other !== item) other.open = false; });
}));
periodControl.addEventListener('change', updateYears);
updateYears();

const trendControl = document.getElementById('trend-period');
function renderTrends() {
  const recent = trendControl.value === 'recent';
  const years = Array.from({length:recent ? 3 : 17}, (_,i)=>(recent ? 2024 : 2008)+i);
  const staffing = years.map(y=>staffWageData.staffing[y].find(r=>r.basis === (recent ? 'Budget schedule positions' : 'Budget-based FTE')).count);
  const wages = years.map(y=>staffWageData.wages[y]);
  const insurance = years.map(y=>historyData.fiscal[y].net_expense_cents);
  const series = [
    {label:recent?'Budget positions':'Budget-based FTE',values:staffing,color:'#496b91',dash:'7 4'},
    {label:'Recorded wages',values:wages,color:'#8b5923',dash:'3 3'},
    {label:'Health insurance',values:insurance,color:'#24613e',dash:''}
  ];
  const host=document.getElementById('trend-chart');
  const width=Math.max(300,Math.min(1050,host.clientWidth));const height=320,left=45,right=20,top=22,bottom=42;
  const maximum=Math.ceil(Math.max(...series.flatMap(s=>s.values.map(v=>100*v/s.values[0])))/50)*50;
  const x=i=>left+i*(width-left-right)/(years.length-1);
  const y=v=>height-bottom-v*(height-top-bottom)/maximum;
  let chart=`<svg viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="trend-svg-title trend-svg-desc"><title id="trend-svg-title">Staffing, wages and insurance growth, ${years[0]}–${years.at(-1)}</title><desc id="trend-svg-desc">Indexed to 100 in ${years[0]}. Original figures are available in the table below. Staffing uses ${recent?'budget schedule positions':'budget-based full-time equivalents'}.</desc>`;
  for(let tick=0;tick<=maximum;tick+=50){chart+=`<line x1="${left}" y1="${y(tick)}" x2="${width-right}" y2="${y(tick)}" stroke="#d5ddd4"/><text x="${left-8}" y="${y(tick)+5}" text-anchor="end">${tick}</text>`;}
  years.forEach((year,i)=>{if(years.length<=5||i===0||i===years.length-1||i%(width<500?4:2)===0)chart+=`<text x="${x(i)}" y="${height-14}" text-anchor="middle">${year}</text>`;});
  for(const s of series){const points=s.values.map((v,i)=>`${x(i)},${y(100*v/s.values[0])}`).join(' ');chart+=`<polyline points="${points}" fill="none" stroke="${s.color}" stroke-width="3" stroke-dasharray="${s.dash}"/>`;s.values.forEach((v,i)=>{chart+=`<circle cx="${x(i)}" cy="${y(100*v/s.values[0])}" r="3.5" fill="${s.color}"><title>${s.label}, ${years[i]}: ${s===series[0]?v:money(v)}; index ${(100*v/s.values[0]).toFixed(1)}</title></circle>`;});}
  chart+='</svg><ul class="trend-legend">'+series.map(s=>`<li><span style="border-color:${s.color};border-top-style:${s.dash?'dashed':'solid'}"></span>${s.label}</li>`).join('')+'</ul>';
  host.innerHTML=chart;
  document.getElementById('trend-table').innerHTML='<table><caption>Full fiscal years · nominal recorded expenses</caption><thead><tr><th scope="col">Year</th><th scope="col">'+series[0].label+'</th><th scope="col">Wages</th><th scope="col">Health insurance</th></tr></thead><tbody>'+years.map((v,i)=>`<tr><th scope="row">${v}</th><td data-label="${series[0].label}">${staffing[i]}</td><td data-label="Recorded wages">${money(wages[i])}</td><td data-label="Health insurance">${money(insurance[i])}</td></tr>`).join('')+'</tbody></table>';
}
trendControl.addEventListener('change',renderTrends);
let trendWidth=0;
new ResizeObserver(entries=>{const w=Math.round(entries[0].contentRect.width);if(w!==trendWidth){trendWidth=w;renderTrends();}}).observe(document.getElementById('trend-chart'));
renderTrends();
