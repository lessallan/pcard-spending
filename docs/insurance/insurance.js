'use strict';
const historyData = JSON.parse(document.getElementById('history-data').textContent);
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
