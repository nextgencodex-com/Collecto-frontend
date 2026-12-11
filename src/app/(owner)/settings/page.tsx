"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/icon";
import { api } from "@/services/api";
import type { Shop } from "@/lib/types";
import { useAppStore } from "@/store/app-store";

export default function SettingsPage() {
  const router = useRouter();
  const shop = useAppStore((s) => s.data.shop);
  const owner = useAppStore((s) => s.data.owner);
  const [overrides, setOverrides] = useState<Partial<Record<keyof Shop, string>>>({});
  const [errs, setErrs] = useState<Record<keyof Shop, string>>({ name: "", phone: "", address: "" });

  const reset = async () => {
    if (!window.confirm("Reset all data to the demo dataset? This cannot be undone.")) return;
    await api.settings.resetDemo();
    setOverrides({});
    setErrs({ name: "", phone: "", address: "" });
    toast("Demo data restored");
    router.push("/dashboard");
  };

  const onChange = async (k: keyof Shop, v: string) => {
    setOverrides((o) => ({ ...o, [k]: v }));
    const res = await api.settings.updateShop(k, v);
    setErrs((e) => ({ ...e, [k]: res.ok ? "" : res.error }));
  };

  const onBlur = (k: keyof Shop) => {
    if (!errs[k]) {
      setOverrides((o) => {
        const next = { ...o };
        delete next[k];
        return next;
      });
    }
  };

  const field = (k: keyof Shop, label: string, hint?: string) => (
    <label className="flex flex-col gap-1.5 text-13 font-medium text-body">
      {label}
      <input
        className="set-in"
        value={overrides[k] ?? shop[k]}
        aria-invalid={!!errs[k]}
        style={errs[k] ? { borderColor: "#C81E3A" } : undefined}
        onChange={(e) => onChange(k, e.target.value)}
        onBlur={() => onBlur(k)}
      />
      {errs[k] ? (
        <span role="alert" className="-mt-px text-meta font-normal text-danger">
          {errs[k]}
        </span>
      ) : (
        hint && <span className="-mt-px text-meta font-normal text-muted-ink">{hint}</span>
      )}
    </label>
  );

  return (
    <div className="flex w-full max-w-[560px] flex-col gap-10 pt-1">
      <div className="flex flex-col gap-1">
        <h1 className="m-0 text-2xl font-bold tracking-[-.025em] text-ink">Settings</h1>
        <span className="text-sm text-muted-ink">Manage your shop profile and app data.</span>
      </div>

      <section className="flex flex-col gap-[18px]">
        <div className="flex flex-col gap-0.5">
          <h2 className="m-0 text-[15px] font-semibold text-ink">Shop details</h2>
          <span className="text-13 text-muted-ink">Changes save automatically.</span>
        </div>
        {field("name", "Shop name")}
        {field("phone", "Phone")}
        {field("address", "Address", "Shown on receipts")}
        <div className="flex items-center gap-2 text-13 text-muted-ink">
          <Icon name="ic-users" size={15} />
          Owner account · <span className="font-medium text-body">{owner.email}</span>
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-0.5">
          <h2 className="m-0 text-[15px] font-semibold text-ink">Demo data</h2>
          <span className="text-13 text-muted-ink">Data is stored in this browser. Reset to restore the sample dataset.</span>
        </div>
        <button onClick={reset} className="h-[38px] rounded-lg border-0 bg-transparent px-3.5 text-sm font-semibold text-danger hover:bg-danger-soft">
          Reset demo data
        </button>
      </section>
    </div>
  );
}
