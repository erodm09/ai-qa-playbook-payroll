import { SEEDED_MONTH, type PayslipLookup } from '../api/payslips.ts';
import { EMPLOYEES } from '../data/employees.ts';
import type { Payslip } from '../payroll/types.ts';

const escapeHtml = (text: string): string =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

const money = new Intl.NumberFormat('en-GB', { minimumFractionDigits: 2 });

const LINES: readonly (readonly [keyof Payslip, string])[] = [
  ['basePay', 'Base pay'],
  ['additionalPay', 'Additional hours'],
  ['overtimePay', 'Overtime (1.5x)'],
  ['grossPay', 'Gross pay'],
  ['pension', 'Pension (4%)'],
  ['incomeTax', 'Income tax'],
  ['netPay', 'Net pay'],
  ['holidayPay', 'Holiday pay set aside (12.5%)'],
];

function renderEmployeeList(month: string, selectedId?: string): string {
  const items = EMPLOYEES.map(({ id, name, role }) => {
    const current = id === selectedId ? ' aria-current="page"' : '';
    const href = `/?employee=${id}&month=${encodeURIComponent(month)}`;
    return `<li><a href="${escapeHtml(href)}"${current}>${escapeHtml(name)}</a> <span>${escapeHtml(role)}</span></li>`;
  });
  return `<nav aria-label="Employees"><h2>Employees</h2><ul>${items.join('')}</ul></nav>`;
}

function renderPayslip(month: string, selection?: PayslipLookup): string {
  if (!selection) return '<p>Choose an employee to see their payslip.</p>';
  if (!selection.found) return `<p role="alert">${escapeHtml(selection.reason)}</p>`;

  const { employee, payslip } = selection;
  const rows = LINES.map(
    ([key, label]) =>
      `<tr><th scope="row">${label}</th><td>${money.format(payslip[key])}</td></tr>`,
  );
  const started = employee.startDate.startsWith(month)
    ? `<p>Started ${employee.startDate}: salary is pro-rated by working days.</p>`
    : '';
  return `<h2>Payslip: ${escapeHtml(employee.name)}</h2>${started}<table><caption>Pay period ${escapeHtml(month)}</caption><tbody>${rows.join('')}</tbody></table>`;
}

export function renderPage(month: string, selection?: PayslipLookup): string {
  const selectedId = selection?.found ? selection.employee.id : undefined;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Fictional Payroll</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <header>
    <h1>Fictional Payroll</h1>
    <p>Made-up rules and people. Not real payroll law.</p>
    <form method="get" action="/">
      ${selectedId ? `<input type="hidden" name="employee" value="${selectedId}">` : ''}
      <label>Pay period <input type="month" name="month" value="${escapeHtml(month || SEEDED_MONTH)}" required></label>
      <button type="submit">Show</button>
    </form>
  </header>
  <main>
    ${renderEmployeeList(month, selectedId)}
    <section aria-label="Payslip">${renderPayslip(month, selection)}</section>
  </main>
</body>
</html>`;
}
