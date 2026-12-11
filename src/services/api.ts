// API facade. Today it is backed by the in-browser mock store (src/store/app-store.ts).
// When the real backend is ready, replace these implementations with fetch() calls —
// the function signatures are what the UI depends on.
import { useAppStore, type CustomerForm, type ItemForm, type ProductForm, type Result, type RiderForm } from "@/store/app-store";

const s = () => useAppStore.getState();

// Single-flight guard prevents duplicate mutations from rapid double-taps / concurrent calls.
const inFlight = new Set<string>();
async function singleFlight<T>(key: string, fn: () => Result<T>): Promise<Result<T>> {
  if (inFlight.has(key)) return { ok: false, error: "Request already in progress." };
  inFlight.add(key);
  try {
    const res = fn();
    await Promise.resolve();
    return res;
  } finally {
    inFlight.delete(key);
  }
}

export const api = {
  auth: {
    login: (role: "owner" | "rider", user: string, pass: string, remember: boolean) => Promise.resolve(s().login(role, user, pass, remember)),
    logout: () => Promise.resolve(s().logout()),
  },
  customers: {
    create: (f: CustomerForm) => singleFlight("customers.create", () => s().saveCustomer(f)),
    assignRider: (customerId: string, riderId: string) => Promise.resolve(s().assignRider(customerId, riderId)),
    extendPayment: (customerId: string, until: string, reason: string) => singleFlight(`customers.extend:${customerId}`, () => s().extendPayment(customerId, until, reason)),
  },
  items: {
    create: (f: ItemForm) => singleFlight("items.create", () => s().saveItem(f)),
  },
  products: {
    create: (f: ProductForm) => singleFlight("products.create", () => s().saveProduct(f)),
    addStock: (code: string, qty: string) => singleFlight(`products.addStock:${code}`, () => s().addStock(code, qty)),
  },
  riders: {
    save: (f: RiderForm) => singleFlight("riders.save", () => s().saveRider(f)),
  },
  payments: {
    record: (customerId: string, lines: { itemId: string; amount: number }[]) =>
      singleFlight(`payments.record:${customerId}`, () => s().recordPayments(customerId, lines)),
    correct: (payId: string, amount: string, reason: string) => singleFlight(`payments.correct:${payId}`, () => s().correctPayment(payId, amount, reason)),
  },
  closings: {
    submit: (input: Parameters<ReturnType<typeof useAppStore.getState>["submitClosing"]>[0]) =>
      singleFlight("closings.submit", () => s().submitClosing(input)),
  },
  notifications: {
    markAllRead: () => Promise.resolve(s().markNotifsRead()),
  },
  settings: {
    updateShop: (k: "name" | "phone" | "address", v: string) => Promise.resolve(s().updateShop(k, v)),
    resetDemo: () => Promise.resolve(s().resetDemo()),
  },
};
