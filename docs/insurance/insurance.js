'use strict';
const copyButton = document.getElementById('copy-request');
copyButton.addEventListener('click', async () => {
  const status = document.getElementById('copy-status');
  try {
    await navigator.clipboard.writeText(document.getElementById('request-text').textContent.trim());
    status.textContent = 'Request text copied. Nothing has been sent.';
  } catch {
    status.textContent = 'Could not copy automatically. Select and copy the request text above. Nothing has been sent.';
  }
});

const historyData = JSON.parse(document.getElementById('history-data').textContent);
const periodControl = document.getElementById('period');
const yearControl = document.getElementById('selected-year');
const money = cents => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'}).format(cents / 100);
const signed = cents => (cents > 0 ? '+' : cents < 0 ? '−' : '') + money(Math.abs(cents));
function renderComparison() {
  const year = Number(yearControl.value);
  const scope = periodControl.value;
  const series = historyData[scope];
  const current = series[year];
  const prior = series[year - 1];
  const label = scope === 'fiscal' ? 'FY' : 'Jan–Nov ';
  const peak = Math.max(...Object.values(series).map(row => row.net_expense_cents));
  document.getElementById('period-note').textContent = scope === 'fiscal'
    ? 'Fiscal years end September 30: FY2026 covers October 1, 2025–September 30, 2026. Calendar 2026 is incomplete.'
    : 'January 1–November 30 in each calendar year. These are 11-month totals, not full-year totals or annualized estimates.';
  document.querySelectorAll('.year-bar').forEach(button => {
    const value = series[button.dataset.year].net_expense_cents;
    button.setAttribute('aria-pressed', String(Number(button.dataset.year) === year));
    button.setAttribute('aria-label', `${label}${button.dataset.year}, ${money(value)}. ${button.dataset.year === '2008' ? 'View baseline' : 'Compare with previous year'}`);
    button.querySelector('strong').textContent = money(value);
    button.querySelector('.history-track span').style.width = `${value / peak * 100}%`;
  });
  document.getElementById('previous-year').disabled = year === 2008;
  document.getElementById('next-year').disabled = year === 2026;
  let content = `<h2 id="comparison-title" tabindex="-1">${prior ? `${label}${year - 1} → ${label}${year}` : `${label}${year} baseline`}</h2>`;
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
  content += `<p class="meta">Debits add to expense; credits subtract. Negative credit amounts above show that subtraction. Zero means no matching amount in the extract. Account codes are kept because their historical use needs confirmation.</p><p class="unknown-note"><strong>Cause remains unknown.</strong> This explains the accounting change, not changes in enrollment, prices, care, benefits or recoveries. <a href="#source-history">Source and method</a></p>`;
  document.getElementById('comparison-content').innerHTML = content;
}
periodControl.addEventListener('change', renderComparison);
yearControl.addEventListener('change', renderComparison);
for (const [id, step] of [['previous-year', -1], ['next-year', 1]]) {
  document.getElementById(id).addEventListener('click', () => { yearControl.value = String(Number(yearControl.value) + step); renderComparison(); });
}
document.querySelectorAll('.year-bar').forEach(button => button.addEventListener('click', () => {
  yearControl.value = button.dataset.year;
  renderComparison();
  if (window.matchMedia('(max-width:1100px)').matches) { document.getElementById('comparison-title').focus({preventScroll:true}); document.getElementById('year-detail').scrollIntoView({block:'start'}); }
}));
renderComparison();
