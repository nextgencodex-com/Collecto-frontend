"use client";
import { useRef, useState } from "react";
import { toast } from "sonner";
import type { Freq } from "@/lib/types";
import { api } from "@/services/api";
import type { ProductForm } from "@/store/app-store";
import { Field, FormActions, FormError, ModalFrame, SelectInput, TextInput } from "./frame";

export function ProductDialog({ onClose }: { onClose: () => void }) {
  const [f, setF] = useState<ProductForm>({ code: "", pname: "", purchase: "", cash: "", price: "", freq: "weekly", amount: "", period: "", stock: "" });
  const [err, setErr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const busyRef = useRef(false);
  const set = (k: keyof ProductForm, v: string) => setF((x) => ({ ...x, [k]: v }));
  const num = (k: keyof ProductForm, label: string, mode: "numeric" | "decimal" = "decimal") => (
    <Field label={label}>
      <TextInput inputMode={mode} value={f[k]} onChange={(e) => set(k, e.target.value)} />
    </Field>
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busyRef.current) return;
    busyRef.current = true;
    setSubmitting(true);
    try {
      const res = await api.products.create(f);
      if (!res.ok) {
        setErr(res.error);
        return;
      }
      onClose();
      toast("Product added");
    } finally {
      busyRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <ModalFrame title="Add product" onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3.5">
          <Field label="Item code">
            <TextInput value={f.code} onChange={(e) => set("code", e.target.value)} placeholder="e.g. KT-110" />
          </Field>
          <Field label="Item name">
            <TextInput value={f.pname} onChange={(e) => set("pname", e.target.value)} />
          </Field>
          {num("purchase", "Purchase price", "decimal")}
          {num("cash", "Cash selling price", "decimal")}
          {num("price", "Installment price", "decimal")}
          {num("stock", "Opening stock", "numeric")}
          <Field label="Default frequency">
            <SelectInput value={f.freq} onChange={(e) => set("freq", e.target.value as Freq)}>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </SelectInput>
          </Field>
          {num("period", "Period (months)", "numeric")}
          {num("amount", "Amount per payment", "decimal")}
        </div>
        <FormError error={err} />
        <FormActions onCancel={onClose} submitLabel="Add product" disabled={submitting} />
      </form>
    </ModalFrame>
  );
}

export function StockDialog({ code, pname, onClose }: { code: string; pname: string; onClose: () => void }) {
  const [qty, setQty] = useState("1");
  const [err, setErr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const busyRef = useRef(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busyRef.current) return;
    busyRef.current = true;
    setSubmitting(true);
    try {
      const res = await api.products.addStock(code, qty);
      if (!res.ok) {
        setErr(res.error);
        return;
      }
      onClose();
      toast(`${res.value} unit(s) added to ${pname}`);
    } finally {
      busyRef.current = false;
      setSubmitting(false);
    }
  };
  return (
    <ModalFrame title="Add stock" onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="text-sm text-body">
          {code} · {pname}
        </div>
        <Field label="Units received">
          <TextInput inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value)} autoFocus />
        </Field>
        <FormError error={err} />
        <FormActions onCancel={onClose} submitLabel="Add stock" disabled={submitting} />
      </form>
    </ModalFrame>
  );
}
