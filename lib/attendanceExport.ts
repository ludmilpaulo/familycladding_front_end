import { AttendanceEntry } from "@/lib/adminAPI";
import { INVOICE_BRAND } from "@/lib/invoiceBrand";

const money = (value: number | string | null | undefined) => {
  const n = typeof value === "string" ? parseFloat(value) : Number(value);
  return `R${(Number.isFinite(n) ? n : 0).toFixed(2)}`;
};

const csvEscape = (value: string | number) => {
  const text = String(value ?? "");
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
};

export function downloadAttendanceCsv(options: {
  entries: AttendanceEntry[];
  totalAmount: string | number;
  year: number;
  month: number;
  week?: string;
  employeeName?: string;
}) {
  const { entries, totalAmount, year, month, week, employeeName } = options;
  const monthName = new Date(year, month - 1, 1).toLocaleString(undefined, { month: "long" });
  const brand = INVOICE_BRAND;

  const headerLines = [
    brand.companyName,
    `${brand.addressLine1}, ${brand.addressLine2}`,
    `${brand.phone} | ${brand.email}`,
    `Attendance export — ${monthName} ${year}${week ? ` | Week ${week}` : ""}${
      employeeName ? ` | ${employeeName}` : ""
    }`,
    `Period total,${money(totalAmount)}`,
    "",
  ];

  const columns = [
    "Date",
    "Weekday",
    "Week",
    "Month",
    "Year",
    "Employee",
    "Status",
    "Amount",
    "Notes",
  ];

  const rows = entries.map((entry) =>
    [
      entry.date,
      entry.weekday,
      entry.week_of_year,
      entry.month_name,
      entry.year,
      entry.employee_name,
      entry.present ? "Present" : "Absent",
      money(entry.effective_amount),
      entry.notes || "",
    ]
      .map(csvEscape)
      .join(",")
  );

  const csv = [...headerLines, columns.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `family-cladding-attendance-${year}-${String(month).padStart(2, "0")}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function buildAttendancePdfHtml(options: {
  entries: AttendanceEntry[];
  totalAmount: string | number;
  year: number;
  month: number;
  week?: string;
  employeeName?: string;
  logoUrl: string;
}) {
  const { entries, totalAmount, year, month, week, employeeName, logoUrl } = options;
  const brand = INVOICE_BRAND;
  const monthName = new Date(year, month - 1, 1).toLocaleString(undefined, { month: "long" });

  const rows = entries
    .map(
      (entry) => `
      <tr>
        <td>${entry.date}</td>
        <td>${entry.weekday}</td>
        <td>W${entry.week_of_year}</td>
        <td>${entry.month_name}</td>
        <td>${entry.employee_name}</td>
        <td>${entry.present ? "Present" : "Absent"}</td>
        <td class="right">${money(entry.effective_amount)}</td>
      </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Attendance — ${brand.companyName}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: Arial, Helvetica, sans-serif; color: #141414; margin: 0; padding: 0; }
    .header { background: #0a0a0a; color: #fff; padding: 22px 28px; display: flex; align-items: center; gap: 16px; }
    .header img { width: 64px; height: 64px; object-fit: contain; background: #fff; border-radius: 2px; padding: 4px; }
    .header h1 { margin: 0; font-size: 26px; color: #c9a227; }
    .header p { margin: 4px 0 0; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255,255,255,0.7); }
    .meta { padding: 12px 28px; border-bottom: 1px solid #e6e0d2; font-size: 12px; color: #5c574c; display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .content { padding: 24px 28px 16px; }
    h2 { margin: 0 0 8px; font-size: 22px; }
    .sub { margin: 0 0 18px; color: #5c574c; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th { text-align: left; background: #0a0a0a; color: #c9a227; padding: 10px 8px; font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase; }
    td { padding: 9px 8px; border-bottom: 1px solid #eee8dc; }
    .right { text-align: right; font-weight: 600; }
    .total { margin-top: 18px; background: #0a0a0a; color: #fff; padding: 14px 16px; display: flex; justify-content: space-between; align-items: center; }
    .total strong { color: #c9a227; font-size: 18px; }
    .footer { margin-top: 28px; padding: 16px 28px; border-top: 1px solid #e6e0d2; background: #f7f4ec; font-size: 11px; color: #5c574c; display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .footer .tag { color: #9a7420; text-transform: uppercase; letter-spacing: 0.14em; font-weight: 600; }
    @media print {
      .no-print { display: none !important; }
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <div class="header">
    <img src="${logoUrl}" alt="${brand.companyName}" />
    <div>
      <h1>${brand.companyName}</h1>
      <p>${brand.tagline}</p>
    </div>
  </div>
  <div class="meta">
    <span>${brand.addressLine1}, ${brand.addressLine2}</span>
    <span>${brand.phone}</span>
    <span>${brand.email}</span>
  </div>
  <div class="content">
    <h2>Employee attendance</h2>
    <p class="sub">
      ${monthName} ${year}${week ? ` · Week ${week}` : ""}${employeeName ? ` · ${employeeName}` : ""} · ${entries.length} records
    </p>
    <table>
      <thead>
        <tr>
          <th>Date</th>
          <th>Weekday</th>
          <th>Week</th>
          <th>Month</th>
          <th>Employee</th>
          <th>Status</th>
          <th class="right">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${
          rows ||
          `<tr><td colspan="7">No attendance records for this filter.</td></tr>`
        }
      </tbody>
    </table>
    <div class="total">
      <span>Period total</span>
      <strong>${money(totalAmount)}</strong>
    </div>
  </div>
  <div class="footer">
    <div>
      <div><strong>${brand.companyName}</strong></div>
      <div>${brand.addressLine1}, ${brand.addressLine2}</div>
      <div>${brand.phone} · ${brand.email}</div>
    </div>
    <div class="tag">${brand.tagline}</div>
  </div>
  <script>
    window.onload = function () {
      setTimeout(function () { window.print(); }, 250);
    };
  </script>
</body>
</html>`;
}

export function openAttendancePdf(options: {
  entries: AttendanceEntry[];
  totalAmount: string | number;
  year: number;
  month: number;
  week?: string;
  employeeName?: string;
}) {
  const logoUrl = `${window.location.origin}${INVOICE_BRAND.logoSrc}`;
  const html = buildAttendancePdfHtml({ ...options, logoUrl });
  const win = window.open("", "_blank", "noopener,noreferrer,width=960,height=720");
  if (!win) {
    throw new Error("Popup blocked — allow popups to export PDF.");
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
}
