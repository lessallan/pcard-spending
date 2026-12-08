# Tyler spending review — December 8, 2026

[Back to the findings overview](./) · [Evidence download guide](evidence/README.txt)

**Public evidence package:** Selected supporting extracts accompany the detailed cases. Original invoices, bank documents, and the complete private transaction database are not included. Monetary fields in downloads are integer cents; see the guide before totaling allocation rows.

**The scan found a strong duplicate-payment candidate, recurring budget overruns, and purchasing-control exceptions worth investigating. It did not establish fraud, theft, or a quantified loss.** Findings below distinguish recorded facts from explanations that still need documents.

**Status:** Full-population screening of the saved standard ledger, payments, and purchase orders is finished. Individual investigation of every flagged transaction is not finished. Original invoices, approvals, bank evidence, and vendor statements are needed to resolve the priority cases. This is a published analytical review of the December 2 export, not a live audit opinion.

## Priority 1 — Possible duplicate payment: Oldcastle, $4,820.59

Invoice **6300075724**, dated **July 24, 2025**, appears twice for **$4,820.59** under the same expanded-detail vendor, **OLDCASTLE APG SOUTH, INC. dba OLDCASTLE COASTAL**. One stored invoice number has a leading space. The other does not.

| Check | Payment date | Payment-register status | Amount |
|---|---|---|---:|
| 497319 | August 1, 2025 | Reconciled | $4,820.59 |
| 497509 | August 8, 2025 | Reconciled | $4,820.59 |

Both register entries name OLDCASTLE COASTAL. Both invoice allocations hit **347-8135 56500**, which the account master labels **Martin Theatre / FEMA-PA / Construction In Progress**. Separate invoice-entry journals are **2025-00005324** and **2025-00005444**. This survives checks for duplicated allocation rows and voided checks.

**Why it matters:** The same vendor, normalized invoice number, invoice date, amount, expense account, and two reconciled checks make this substantially stronger than an amount-only match. Total recorded payments are $9,641.18; the possible excess payment is **one payment, $4,820.59**, subject to confirmation and recovery history.

**What remains uncertain:** No negative invoice amount was found in the available expanded Oldcastle records. A search of recent standard-ledger descriptions found no vendor/invoice-named recovery, but those descriptions are often generic. Neither search rules out a refund, credit against another invoice, correction, or subsequent recovery.

**Next evidence:** Both original invoice images and AP entry histories, check images/bank clearing evidence, and the vendor statement through the latest date. Determine whether the two records represent the same obligation and whether an overpayment was recovered. Do not infer deliberate circumvention from the leading space alone.

**Source references:** `payments-2025.xlsx`, rows **41470 and 41660**; `gl-expanded-detail-2025-07.xlsx`, row **7937** and related allocations; `gl-expanded-detail-2025-08.xlsx`, row **1565** and related allocations. See [invoice evidence](evidence/oldcastle-invoice-allocations.csv) and [payment checks](evidence/oldcastle-payments.csv).

## Priority 2 — Legal-services spending exceeded the budget recorded in Tyler in two consecutive years

Account **001-1400 53100**, City Attorneys / Professional Services:

| Fiscal year ending September 30 | Net expense entries | Recorded adopted budget plus adjustments | Difference | Above budget |
|---|---:|---:|---:|---:|
| 2025 | $1,285,800.76 | $1,000,000.00 | $285,800.76 | 28.6% |
| 2026 | $1,433,440.29 | $850,000.00 | $583,440.29 | 68.6% |

Actuals increased **$147,639.53, or 11.5%**, while the recorded budget fell $150,000. No budget-adjustment entries were found for this account in either fiscal year. Actuals include credits and accrual reversals; they are not simply gross invoice totals. For example, the $108,413 FY2025 accrual has a corresponding FY2026 reversing credit included in these calculations.

**Why it matters:** This is a recurring budget-management exception, rather than merely a growing vendor total. Some account entries have populated budget-override fields. An override records processing activity; it does not establish improper approval or individual misconduct.

**What remains uncertain:** The legally controlling appropriation level, complete approved budget amendments, accounting-basis adjustments, litigation workload, rates, and contract terms have not been reconciled to this reconstructed account-level budget. These are **recorded-budget overruns**, not a finding of unlawful overspending or excessive legal fees.

**Next evidence:** Final amended budget and budget-to-actual report, legal-services agreements, monthly invoices by matter, authorized rates and hours, and approvals explaining the repeated variance.

**Sources:** [All recent account entries, with workbook/row references](evidence/legal-services-ledger.csv); [historical account totals](evidence/legal-services-history.csv). FY2025 adopted-budget source: `gl-transactions-2024-H2.xlsx`, row **25626**. Fiscal years use October–September, not calendar years.

## Priority 3 — Two related same-day orders below the $100,000 threshold

**CORE & MAIN LP**, January 16, 2026:

| PO | Description in expanded detail | Amount | Recorded expensed |
|---|---|---:|---:|
| 2026-00000770 | meters for contractors | $99,633.12 | $99,633.12 |
| 2026-00000771 | mxus for contractors | $98,125.02 | $98,125.02 |

Combined: **$197,758.14**. Both are marked Completed, share account **410-3630 55200**, and concern Underground Utilities operating supplies.

The city's [October 28, 2025 purchasing manual](https://www.panamacity.gov/DocumentCenter/View/12277) sets commission approval above $100,000 and describes competitive-solicitation requirements, with exceptions. Its requirements must be evaluated against the actual procurement method and applicable exceptions.

**Why it matters:** Same vendor, date, related equipment descriptions, shared account, and both amounts just below $100,000 warrant a combined-procurement review. This is a **possible split-purchase pattern**, not proof that anyone split an order to evade review.

**Next evidence:** Requisitions, quotes, contract/solicitation or cooperative-purchasing authority, approval routing, and delivery locations. Determine whether these were separately justified purchases or releases under an already approved contract. The $197,758.14 is the amount to review, not a loss estimate.

**Sources:** `purchase-orders-2020-through-2026-12-02.xlsx`, rows **14543–14544**; [PO evidence](evidence/core-main-orders.csv); [descriptions and account references](evidence/core-main-descriptions.csv).

## Priority 4 — Large PO amount/expense mismatch: ACE Industries

PO **2021-00000828**, January 14, 2021, shows an amount of **$90,045.25** and expensed amount of **$1,095,258.70**: a displayed difference of **$1,005,213.45**. Six reconciled payments to ACE Industries total exactly **$1,095,258.70**, corroborating the expense total independently of the PO display.

**Important counterevidence:** Commission records document approved changes for ACE's Aluminum Fabrication Building crane project. The [February 8, 2022 minutes](https://www.panamacity.gov/AgendaCenter/ViewFile/Minutes/_02082022-543) approve $6,031.25, matching one payment. The [January 25 agenda](https://www.panamacity.gov/AgendaCenter/ViewFile/Agenda/_01252022-542) states $2,660 for another change; the [minutes](https://www.panamacity.gov/AgendaCenter/ViewFile/Item/8393?fileID=21191) instead state $2,260. The payment register contains $2,660. This $400 source discrepancy also needs resolution.

**Interpretation:** High-confidence mismatch in the exported fields; unresolved meaning. The displayed PO amount may reflect an amendment, remaining amount, or other historical data condition. **Do not call the $1.005 million difference unauthorized spending.**

**Next evidence:** Original executed contract, complete PO revisions/change orders, approval records and final payment reconciliation. Reconcile original contract plus all approved changes to the $1,095,258.70 paid.

**Sources:** `purchase-orders-2020-through-2026-12-02.xlsx`, row **2889**; [six payment records](evidence/ace-payments.csv).

## Other patterns to investigate

- **Fire overtime over recorded budget in consecutive years:** FY2025 $476,836.67 against $350,000; FY2026 $533,599.95 against $427,414. Account **001-2200 51400**. Check vacancies, staffing coverage, pay rates, grants, and shift approvals before classifying any amount as waste. See budget candidates (private review file; not included in public downloads).
- **Unresolved reconciliation status:** 116 AP payment rows dated before December 2, 2025 still show Open in the export. Of these, 73 Bank of America EFT records total **$12,361,015.01**, dated September 2020–November 2025. Monthly card settlements may be reconciled through another workflow. This is a bank-reconciliation/control question, not proof of unpaid bills, missing money, or outstanding checks. See records (private review file; not included in public downloads).
- **Other invoice-number variants:** Normalizing spaces/punctuation, while preserving originals, produced **eight groups** across 37,387 distinct positive invoice/payment signatures. All 16 associated payment records were examined; 15 show Reconciled and one Open. Some use recurring monthly/date-based references or generic insurance identifiers, which weakens the duplicate inference. Oldcastle is the strongest specific candidate. The $223.50 Coca-Cola pair also merits original-invoice comparison. See all candidate groups (private review file; not included in public downloads).
- **Historical repeated amounts:** 129 same-vendor/same-day/equal-amount AP groups of at least $1,000 each were flagged from September 30, 2007 onward, after removing voided payments. The largest is two Burke Blue checks, **474892 and 474893**, each **$192,802.25**, on January 20, 2023. These remain weak duplicate leads without invoices or closing statements. Public records establish that Burke Blue also handles city real-estate transactions, making distinct closings a plausible alternative. See candidate register (private review file; not included in public downloads) and [example city transaction documentation](https://www.panamacity.gov/AgendaCenter/ViewFile/Item/10756?fileID=24982).
- **PO exceptions across the requested period:** 426 POs show expensed amounts exceeding their displayed amounts by both more than $100 and more than 5%. They are screening candidates, not 426 confirmed overruns. Amendments, historical conversion, blanket-order accounting and current-amount semantics need review. See ranked records (private review file; not included in public downloads).
- **Vendor growth:** Large jumps are concentrated in construction and utility vendors. For example, calendar-2025 payments to Gulf Coast Utility Contractors were $13,545,438.65 versus a prior-three-year median of $1,233,448.24. Infrastructure project schedules can explain this. Compare quantities, bids, approved scope and change orders before assessing waste. See all growth candidates (private review file; not included in public downloads).

## Apparent red flags that were downgraded

- Two Preferred Governmental Insurance Trust checks for $60,603.17 on May 9, 2025 correspond to different invoice numbers and March/April invoice dates. Equal amounts alone are not evidence of duplication.
- Two Servpro checks for $51,850.43 on October 31, 2025 correspond to invoices 5915 and 6057 dated August 18 and October 22. Distinct references weaken the same-invoice hypothesis, but identical charges can still be compared with the work orders.
- Historical journals frequently show April 2014 migration timestamps and migration-account creators. Treating those dates as ordinary late-entry behavior would produce misleading results.
- Inventory journal **2019-00006927** contains enormous offsetting entries. A ranking based only on the debit-side budget-override rows would falsely suggest hundreds of millions of dollars of spending. Full-journal debits and credits offset; this is not evidence of a corresponding cash loss.
- Two exact payment-identity collisions are $0.25 payroll rows from January 2014. They were retained and identified as data-quality exceptions, not presented as material theft. No AP bank/type/number/date collision was found.

## Population, method, and limits

The source is the saved Tyler export and collection notes (December 2, 2026 archive), collected December 2, 2026. This review read **170 source workbooks**:

| Population | Rows | Use |
|---|---:|---|
| Standard general ledger | 5,613,093 | Full-history account, budget, journal, timing and control screening; earliest record September 30, 2007 |
| Payments | 1,018,549 | Status, identity, repeated-payment and vendor-trend screening; earliest returned payment January 2, 2002 |
| Purchase orders | 158,309 | Expense/amount differences and procurement clustering |
| Expanded ledger detail | 284,095 | January 2025–December 2, 2026 invoice and PO context; overlaps the standard ledger |
| Chart of accounts | 25,892 | Account labels and classifications; every standard-ledger account matched |

The main historical window is September 30, 2007–December 2, 2026. Earlier payment/PO records were retained as supplementary context. Calendar 2026 and FY2027 are partial where applicable. No claim is made that the live system has been refreshed through December 8.

All input hashes and row counts matched the saved manifest. An independent XML extraction check compared all retained fields in 850 sampled rows across all 170 workbooks, with no discrepancies. See [verification results](evidence/extraction-verification.json). Amounts use integer cents. Source row references are original Excel row numbers, with headers on row 1. The standard ledger, expanded detail, payments, POs, budget entries and encumbrances were **not added together as spending**. The overlapping default-scope PO file and superseded export were excluded. The project-transaction workbook was not separately added or screened as an independent spending population. Source totals match the archived inquiry row counts; this is not a bank or audited-financial-statement reconciliation.

Screening included all retained standard-ledger rows, but individual document review covered selected leads only. Raw automated queues for budget overrides, self-posting and late journals contain migration, accrual, transfer and other legitimate entries; their counts/dollars are not misconduct findings. A missing invoice in this archive does not prove that an invoice does not exist. No merchant/cardholder decisions from the separate PCards ledger were imported or treated as established Tyler matches.

The budget screen reconstructs adopted budget plus net adjustments and compares net Journal Entry expenses by account and October–September fiscal year. It does not certify legal appropriation compliance. Vendor trends use exact recorded payee names and nominal dollars, without inflation or workload adjustment; name changes may fragment history. No statistical fraud probability, Benford accusation, or overall loss total is claimed. The method follows the distinction between red flags and established fraud emphasized in [GAO's fraud-risk framework](https://www.gao.gov/assets/gao-15-593sp.pdf).

**Unfinished evidence work:** Original invoices and bank clearing/recovery evidence for the duplicate candidates; full contract and approval histories for the PO cases; final amended budgets and service/output comparisons for potential waste; historical vendor-master changes, bank-account relationships and asset inventories for theft/related-party testing. Those records are not comprehensively present in this archive. The analysis has not established personal benefit, intent, fictitious vendors, missing assets, or price gouging.

**Recommended next step:** Resolve the Oldcastle pair first, then the legal-budget variance and Core & Main procurement records. The specific evidence requests above are ready for use; no messages were sent and no records were changed in Tyler. This written review and selected evidence extracts are published on Penny Ping.
