import type { ReactNode } from "react";

/* ================= MODULE DEFINITION ================= */

// Every searchable module (invoices, patients, claims, ...) registers one of
// these. To add a new module to the intent engine, write a new definition
// and add it to MODULES in modules.ts — nothing else needs to change.
export type ColumnDef<T> = {
  label: string;
  render: (item: T) => ReactNode;
};

export type ModuleDefinition<T extends { id: string } = any> = {
  id: string; // e.g. "invoices" — also used as the Firestore collection / route
  label: string; // display label, e.g. "Invoices"
  noun: string; // plural noun used in generated phrases, e.g. "invoices"

  // Words that identify this module in a typed query, e.g. ["invoice", "invoices"]
  keywords: string[];

  fetch: () => Promise<T[]>;

  // Fields matched against free-text search (in addition to the record id)
  searchFields: (keyof T)[];

  // Spoken phrase -> actual stored value, e.g. { unpaid: "pending", paid: "paid" }
  statusField?: keyof T;
  statusWords?: Record<string, string>;

  // Field holding a date-ish value (string date or Firestore Timestamp)
  dateField?: keyof T;

  // Field holding a monetary amount, shown as a "Total: $X" summary
  amountField?: keyof T;

  columns: ColumnDef<T>[];
};
