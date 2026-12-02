"use client";

import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import {
  adminAPI,
  adminEndpoints,
  AttendanceEntry,
  Employee,
} from "@/lib/adminAPI";
import { downloadAttendanceCsv, openAttendancePdf } from "@/lib/attendanceExport";

const money = (value: number | string | null | undefined) => {
  const n = typeof value === "string" ? parseFloat(value) : Number(value);
  return `R${(Number.isFinite(n) ? n : 0).toFixed(2)}`;
};

const AttendanceAdmin: React.FC = () => {
  const now = new Date();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [entries, setEntries] = useState<AttendanceEntry[]>([]);
  const [totalAmount, setTotalAmount] = useState("0.00");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [week, setWeek] = useState<string>("");
  const [employeeFilter, setEmployeeFilter] = useState<string>("");

  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [employeeForm, setEmployeeForm] = useState({
    name: "",
    role: "",
    phone: "",
    email: "",
    default_daily_amount: "",
  });

  const [showEntryForm, setShowEntryForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<AttendanceEntry | null>(null);
  const [entryForm, setEntryForm] = useState({
    employee: "",
    date: now.toISOString().slice(0, 10),
    present: true,
    daily_amount: "",
    notes: "",
  });

  const loadEmployees = async () => {
    const data = await adminAPI.getAll(adminEndpoints.employees);
    setEmployees(data as Employee[]);
  };

  const loadAttendance = async () => {
    const params = new URLSearchParams();
    params.set("year", String(year));
    params.set("month", String(month));
    if (week) params.set("week", week);
    if (employeeFilter) params.set("employee", employeeFilter);
    const data = await adminAPI.getAttendance(`?${params.toString()}`);
    setEntries(data.results || []);
    setTotalAmount(data.total_amount || "0.00");
  };

  const refresh = async () => {
    try {
      setLoading(true);
      setError(null);
      await Promise.all([loadEmployees(), loadAttendance()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load attendance");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, month, week, employeeFilter]);

  const dateMeta = useMemo(() => {
    const d = new Date(entryForm.date + "T00:00:00");
    if (Number.isNaN(d.getTime())) return null;
    const weekOfYear = getIsoWeek(d);
    return {
      weekday: d.toLocaleDateString(undefined, { weekday: "long" }),
      monthName: d.toLocaleDateString(undefined, { month: "long" }),
      weekOfYear,
      day: d.getDate(),
    };
  }, [entryForm.date]);

  const saveEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      await adminAPI.create(adminEndpoints.employees, {
        name: employeeForm.name,
        role: employeeForm.role,
        phone: employeeForm.phone,
        email: employeeForm.email,
        default_daily_amount: employeeForm.default_daily_amount
          ? Number(employeeForm.default_daily_amount)
          : null,
        is_active: true,
      });
      setShowEmployeeForm(false);
      setEmployeeForm({ name: "", role: "", phone: "", email: "", default_daily_amount: "" });
      setSuccess("Employee added");
      await loadEmployees();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save employee");
    }
  };

  const openCreateEntry = () => {
    setEditingEntry(null);
    setEntryForm({
      employee: employeeFilter || (employees[0] ? String(employees[0].id) : ""),
      date: now.toISOString().slice(0, 10),
      present: true,
      daily_amount: "",
      notes: "",
    });
    setShowEntryForm(true);
  };

  const openEditEntry = (entry: AttendanceEntry) => {
    setEditingEntry(entry);
    setEntryForm({
      employee: String(entry.employee),
      date: entry.date,
      present: entry.present,
      daily_amount: entry.daily_amount != null ? String(entry.daily_amount) : "",
      notes: entry.notes || "",
    });
    setShowEntryForm(true);
  };

  const saveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      const payload = {
        employee: Number(entryForm.employee),
        date: entryForm.date,
        present: entryForm.present,
        daily_amount: entryForm.daily_amount ? Number(entryForm.daily_amount) : null,
        notes: entryForm.notes,
      };
      if (editingEntry) {
        await adminAPI.update(adminEndpoints.attendance, editingEntry.id, payload);
        setSuccess("Attendance updated");
      } else {
        await adminAPI.create(adminEndpoints.attendance, payload);
        setSuccess("Attendance added");
      }
      setShowEntryForm(false);
      await loadAttendance();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save attendance");
    }
  };

  const deleteEntry = async (id: number) => {
    if (!window.confirm("Delete this attendance record?")) return;
    try {
      await adminAPI.delete(adminEndpoints.attendance, id);
      setSuccess("Attendance deleted");
      await loadAttendance();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  const selectedEmployeeName = employeeFilter
    ? employees.find((e) => String(e.id) === employeeFilter)?.name
    : undefined;

  const exportPayload = {
    entries,
    totalAmount,
    year,
    month,
    week: week || undefined,
    employeeName: selectedEmployeeName,
  };

  const handleExportCsv = () => {
    try {
      downloadAttendanceCsv(exportPayload);
      setSuccess("CSV exported");
    } catch (err) {
      setError(err instanceof Error ? err.message : "CSV export failed");
    }
  };

  const handleExportPdf = () => {
    try {
      openAttendancePdf(exportPayload);
      setSuccess("PDF preview opened — use Print to save as PDF");
    } catch (err) {
      setError(err instanceof Error ? err.message : "PDF export failed");
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow !text-brand-gold-deep">Workforce</p>
            <div className="gold-rule mt-3 mb-3" />
            <h1 className="font-display text-2xl sm:text-3xl text-brand-ink">Employee attendance</h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Track days worked by month and ISO week, with optional daily amounts and auto totals.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 w-full lg:w-auto">
            <button type="button" className="admin-btn-ghost justify-center" onClick={handleExportCsv}>
              Export CSV
            </button>
            <button type="button" className="admin-btn-dark justify-center" onClick={handleExportPdf}>
              Export PDF
            </button>
            <button type="button" className="admin-btn-ghost justify-center" onClick={() => setShowEmployeeForm(true)}>
              Add employee
            </button>
            <button type="button" className="admin-btn-primary justify-center" onClick={openCreateEntry}>
              Add attendance
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {success}
          </div>
        )}

        <div className="admin-card p-4 grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="admin-label">Year</label>
            <input
              type="number"
              className="admin-input"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="admin-label">Month</label>
            <select
              className="admin-input"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  {new Date(2000, m - 1, 1).toLocaleString(undefined, { month: "long" })}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="admin-label">Week of year (optional)</label>
            <input
              type="number"
              min={1}
              max={53}
              className="admin-input"
              value={week}
              placeholder="e.g. 12"
              onChange={(e) => setWeek(e.target.value)}
            />
          </div>
          <div>
            <label className="admin-label">Employee</label>
            <select
              className="admin-input"
              value={employeeFilter}
              onChange={(e) => setEmployeeFilter(e.target.value)}
            >
              <option value="">All employees</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name}
                </option>
              ))}
            </select>
          </div>
          <div className="rounded-sm bg-brand-black text-white p-3 flex flex-col justify-center">
            <p className="text-[10px] uppercase tracking-[0.14em] text-brand-gold">Period total</p>
            <p className="font-display text-2xl mt-1">{money(totalAmount)}</p>
            <p className="text-xs text-white/60 mt-1">{entries.length} day records</p>
          </div>
        </div>

        <div className="admin-card overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 rounded-sm bg-black/5 animate-pulse" />
              ))}
            </div>
          ) : entries.length === 0 ? (
            <div className="text-center py-12">
              <p className="font-display text-2xl text-brand-ink">No attendance for this filter</p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Add employees, then log daily attendance with optional pay amounts.
              </p>
            </div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-brand-black text-brand-gold">
                    <tr>
                      {[
                        "Date",
                        "Weekday",
                        "Week",
                        "Month",
                        "Employee",
                        "Status",
                        "Amount",
                        "Actions",
                      ].map((label) => (
                        <th
                          key={label}
                          className="px-4 py-3 text-left text-[11px] uppercase tracking-[0.12em]"
                        >
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-soft)]">
                    {entries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-[var(--surface)]/80">
                        <td className="px-4 py-3 text-sm text-brand-ink">{entry.date}</td>
                        <td className="px-4 py-3 text-sm">{entry.weekday}</td>
                        <td className="px-4 py-3 text-sm">W{entry.week_of_year}</td>
                        <td className="px-4 py-3 text-sm">
                          {entry.month_name} {entry.year}
                        </td>
                        <td className="px-4 py-3 text-sm font-medium">{entry.employee_name}</td>
                        <td className="px-4 py-3 text-sm">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-sm ${
                              entry.present
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {entry.present ? "Present" : "Absent"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold">
                          {money(entry.effective_amount)}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              className="admin-btn-ghost !py-1.5 !px-3"
                              onClick={() => openEditEntry(entry)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="admin-btn-danger !py-1.5 !px-3"
                              onClick={() => deleteEntry(entry.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="md:hidden divide-y divide-[var(--border-soft)]">
                {entries.map((entry) => (
                  <div key={entry.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-brand-ink truncate">{entry.employee_name}</p>
                        <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                          {entry.date} · {entry.weekday} · W{entry.week_of_year}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)] mt-1">
                          {entry.month_name} {entry.year}
                        </p>
                      </div>
                      <span
                        className={`inline-flex shrink-0 px-2 py-1 text-xs font-semibold rounded-sm ${
                          entry.present
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {entry.present ? "Present" : "Absent"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-brand-ink">{money(entry.effective_amount)}</p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="admin-btn-ghost !py-1.5 !px-3"
                          onClick={() => openEditEntry(entry)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-btn-danger !py-1.5 !px-3"
                          onClick={() => deleteEntry(entry.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {showEmployeeForm && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <form onSubmit={saveEmployee} className="admin-card w-full max-w-lg p-6 space-y-4">
            <h2 className="font-display text-2xl text-brand-ink">Add employee</h2>
            <div>
              <label className="admin-label">Name *</label>
              <input
                required
                className="admin-input"
                value={employeeForm.name}
                onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })}
              />
            </div>
            <div>
              <label className="admin-label">Role</label>
              <input
                className="admin-input"
                value={employeeForm.role}
                onChange={(e) => setEmployeeForm({ ...employeeForm, role: e.target.value })}
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="admin-label">Phone</label>
                <input
                  className="admin-input"
                  value={employeeForm.phone}
                  onChange={(e) => setEmployeeForm({ ...employeeForm, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="admin-label">Email</label>
                <input
                  type="email"
                  className="admin-input"
                  value={employeeForm.email}
                  onChange={(e) => setEmployeeForm({ ...employeeForm, email: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="admin-label">Default daily amount (optional)</label>
              <input
                type="number"
                min={0}
                step="0.01"
                className="admin-input"
                value={employeeForm.default_daily_amount}
                onChange={(e) =>
                  setEmployeeForm({ ...employeeForm, default_daily_amount: e.target.value })
                }
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="admin-btn-ghost" onClick={() => setShowEmployeeForm(false)}>
                Cancel
              </button>
              <button type="submit" className="admin-btn-primary">
                Save employee
              </button>
            </div>
          </form>
        </div>
      )}

      {showEntryForm && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <form onSubmit={saveEntry} className="admin-card w-full max-w-lg p-6 space-y-4">
            <h2 className="font-display text-2xl text-brand-ink">
              {editingEntry ? "Edit attendance" : "Add attendance"}
            </h2>
            <div>
              <label className="admin-label">Employee *</label>
              <select
                required
                className="admin-input"
                value={entryForm.employee}
                onChange={(e) => setEntryForm({ ...entryForm, employee: e.target.value })}
              >
                <option value="">Select employee</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="admin-label">Date *</label>
              <input
                type="date"
                required
                className="admin-input"
                value={entryForm.date}
                onChange={(e) => setEntryForm({ ...entryForm, date: e.target.value })}
              />
              {dateMeta && (
                <p className="mt-2 text-xs text-[var(--text-secondary)]">
                  {dateMeta.weekday} · Day {dateMeta.day} · {dateMeta.monthName} · Week{" "}
                  {dateMeta.weekOfYear} of year
                </p>
              )}
            </div>
            <label className="flex items-center gap-2 text-sm text-brand-ink">
              <input
                type="checkbox"
                checked={entryForm.present}
                onChange={(e) => setEntryForm({ ...entryForm, present: e.target.checked })}
              />
              Present
            </label>
            <div>
              <label className="admin-label">Daily amount (optional)</label>
              <input
                type="number"
                min={0}
                step="0.01"
                className="admin-input"
                value={entryForm.daily_amount}
                placeholder="Uses employee default if empty"
                onChange={(e) => setEntryForm({ ...entryForm, daily_amount: e.target.value })}
              />
            </div>
            <div>
              <label className="admin-label">Notes</label>
              <textarea
                className="admin-input min-h-[80px]"
                value={entryForm.notes}
                onChange={(e) => setEntryForm({ ...entryForm, notes: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="admin-btn-ghost" onClick={() => setShowEntryForm(false)}>
                Cancel
              </button>
              <button type="submit" className="admin-btn-primary">
                Save attendance
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
};

function getIsoWeek(date: Date) {
  const tmp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  return Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export default AttendanceAdmin;
