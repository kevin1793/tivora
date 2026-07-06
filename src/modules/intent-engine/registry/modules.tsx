import type { ModuleDefinition } from "./types";

import { getInvoices, type Invoice } from "../../invoices/services/invoiceService";
import { getPatients, type Patient } from "../../patients/services/patientService";
import { getClaims, type Claim } from "../../claims/services/claimService";
import { getVisits, type Visit } from "../../visits/services/visitService";
import { getEmployees, type Employee } from "../../employees/services/employeeService";
import { getExpenses, type Expense } from "../../expenses/services/expenseService";
import { getRoles, type Role } from "../../roles/services/roleService";
import { getUsers, type User } from "../../users/services/userService";

/* ================= HELPERS ================= */

function money(n: number | undefined) {
  return `$${(n ?? 0).toFixed(2)}`;
}

function dateLabel(value: unknown) {
  if (!value) return "—";
  if (typeof value === "string") return value;
  if (typeof (value as any)?.toDate === "function") {
    return (value as any).toDate().toLocaleDateString();
  }
  return String(value);
}

const POSITIVE_STATUSES = ["paid", "active", "approved", "completed", "reimbursed"];
const NEGATIVE_STATUSES = [
  "overdue", "denied", "rejected", "cancelled", "canceled", "disabled", "inactive",
];

function statusBadge(value: string | undefined) {
  const v = (value ?? "").toLowerCase();

  const style = POSITIVE_STATUSES.includes(v)
    ? { bg: "#dcfce7", text: "#166534" }
    : NEGATIVE_STATUSES.includes(v)
    ? { bg: "#fee2e2", text: "#991b1b" }
    : { bg: "#e5e7eb", text: "#374151" };

  return (
    <span
      style={{
        padding: "2px 8px",
        borderRadius: 12,
        fontSize: 12,
        fontWeight: 600,
        background: style.bg,
        color: style.text,
      }}
    >
      {value}
    </span>
  );
}

/* ================= INVOICES ================= */

const invoices: ModuleDefinition<Invoice> = {
  id: "invoices",
  label: "Invoices",
  noun: "invoices",
  keywords: ["invoice", "invoices"],
  fetch: getInvoices,
  searchFields: ["customer", "invoiceNumber"],
  statusField: "status",
  statusWords: {
    unpaid: "pending",
    pending: "pending",
    overdue: "overdue",
    paid: "paid",
    draft: "draft",
    sent: "sent",
  },
  dateField: "date",
  amountField: "amount",
  columns: [
    { label: "Invoice #", render: (i) => i.invoiceNumber },
    { label: "Customer", render: (i) => i.customer },
    { label: "Date", render: (i) => dateLabel(i.date) },
    { label: "Amount", render: (i) => money(i.amount) },
    { label: "Status", render: (i) => statusBadge(i.status) },
  ],
};

/* ================= PATIENTS ================= */

const patients: ModuleDefinition<Patient> = {
  id: "patients",
  label: "Patients",
  noun: "patients",
  keywords: ["patient", "patients"],
  fetch: getPatients,
  searchFields: ["name", "phone", "email"],
  statusField: "status",
  statusWords: {
    active: "active",
    inactive: "inactive",
  },
  columns: [
    { label: "Name", render: (p) => p.name },
    { label: "Phone", render: (p) => p.phone || "—" },
    { label: "Email", render: (p) => p.email || "—" },
    { label: "Status", render: (p) => statusBadge(p.status) },
  ],
};

/* ================= CLAIMS ================= */

const claims: ModuleDefinition<Claim> = {
  id: "claims",
  label: "Claims",
  noun: "claims",
  keywords: ["claim", "claims"],
  fetch: getClaims,
  searchFields: [],
  statusField: "state",
  statusWords: {
    new: "new",
    approved: "approved",
    "partially paid": "partially_paid",
    paid: "paid",
    denied: "denied",
  },
  dateField: "date",
  amountField: "amount",
  columns: [
    { label: "Date", render: (c) => dateLabel(c.date) },
    { label: "Amount", render: (c) => money(c.amount) },
    { label: "Paid", render: (c) => money(c.paidAmount) },
    { label: "State", render: (c) => statusBadge(c.state) },
  ],
};

/* ================= VISITS ================= */

const visits: ModuleDefinition<Visit> = {
  id: "visits",
  label: "Visits",
  noun: "visits",
  keywords: ["visit", "visits"],
  fetch: getVisits,
  searchFields: [],
  statusField: "status",
  statusWords: {
    scheduled: "scheduled",
    completed: "completed",
    cancelled: "cancelled",
    canceled: "cancelled",
  },
  dateField: "start",
  columns: [
    { label: "Start", render: (v) => dateLabel(v.start) },
    { label: "End", render: (v) => dateLabel(v.end) },
    { label: "Billing", render: (v) => v.billingType },
    { label: "Status", render: (v) => statusBadge(v.status) },
  ],
};

/* ================= EMPLOYEES ================= */

const employees: ModuleDefinition<Employee> = {
  id: "employees",
  label: "Employees",
  noun: "employees",
  keywords: ["employee", "employees"],
  fetch: getEmployees,
  searchFields: ["name", "email", "role"],
  statusField: "status",
  statusWords: {
    active: "active",
    inactive: "inactive",
  },
  dateField: "createdAt",
  columns: [
    { label: "Name", render: (e) => e.name },
    { label: "Email", render: (e) => e.email || "—" },
    { label: "Role", render: (e) => e.role },
    { label: "Rate", render: (e) => money(e.rate) },
    { label: "Status", render: (e) => statusBadge(e.status) },
  ],
};

/* ================= EXPENSES ================= */

const expenses: ModuleDefinition<Expense> = {
  id: "expenses",
  label: "Expenses",
  noun: "expenses",
  keywords: ["expense", "expenses"],
  fetch: getExpenses,
  searchFields: ["title", "category"],
  statusField: "status" as keyof Expense,
  statusWords: {
    pending: "pending",
    approved: "approved",
    rejected: "rejected",
    reimbursed: "reimbursed",
  },
  dateField: "date",
  amountField: "amount",
  columns: [
    { label: "Title", render: (e) => e.title },
    { label: "Category", render: (e) => e.category },
    { label: "Amount", render: (e) => money(e.amount) },
    { label: "Date", render: (e) => dateLabel(e.date) },
  ],
};

/* ================= ROLES ================= */

const roles: ModuleDefinition<Role> = {
  id: "roles",
  label: "Roles",
  noun: "roles",
  keywords: ["role", "roles"],
  fetch: getRoles,
  searchFields: ["name", "description"],
  columns: [
    { label: "Name", render: (r) => r.name },
    { label: "Description", render: (r) => r.description },
    { label: "Permissions", render: (r) => String(r.permissions?.length ?? 0) },
  ],
};

/* ================= USERS ================= */

const users: ModuleDefinition<User> = {
  id: "users",
  label: "Users",
  noun: "users",
  keywords: ["user", "users"],
  fetch: getUsers,
  searchFields: ["name", "email"],
  statusField: "status",
  statusWords: {
    active: "active",
    invited: "invited",
    disabled: "disabled",
  },
  dateField: "createdAt",
  columns: [
    { label: "Name", render: (u) => u.name },
    { label: "Email", render: (u) => u.email },
    { label: "Status", render: (u) => statusBadge(u.status) },
  ],
};

/* ================= REGISTRY ================= */
/* Add a new module to the intent engine by adding its definition here. */

export const MODULES: ModuleDefinition[] = [
  invoices,
  patients,
  claims,
  visits,
  employees,
  expenses,
  roles,
  users,
];
