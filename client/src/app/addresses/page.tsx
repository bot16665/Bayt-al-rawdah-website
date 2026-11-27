"use client";
import { FormEvent, useEffect, useState } from "react";
import { PageShell } from "@/components/Shell";
import { AuthGuard } from "@/components/AuthGuard";
import { api } from "@/lib/api";
import { Address } from "@/types";

const empty = { label: "Home", fullName: "", phone: "", house: "", street: "", landmark: "", city: "", state: "", pincode: "", isDefault: false };

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Address | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  const load = async () => { setLoading(true); try { const r = await api<{ addresses: Address[] }>("/addresses"); setAddresses(r.addresses); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(empty); setCreating(true); setError(""); };
  const openEdit = (a: Address) => { setEditing(a); setForm({ label: a.label, fullName: a.fullName, phone: a.phone, house: a.house, street: a.street, landmark: a.landmark || "", city: a.city, state: a.state, pincode: a.pincode, isDefault: a.isDefault }); setCreating(true); setError(""); };
  const close = () => { setCreating(false); setEditing(null); setError(""); };

  const save = async (e: FormEvent) => {
    e.preventDefault(); setError("");
    try {
      const body = { ...form, landmark: form.landmark || null };
      if (editing) await api(`/addresses/${editing.id}`, { method: "PATCH", body });
      else await api("/addresses", { method: "POST", body });
      close(); await load();
    } catch (err: unknown) { setError(err instanceof Error ? err.message : "Failed to save address"); }
  };
  const remove = async (id: string) => { await api(`/addresses/${id}`, { method: "DELETE" }); await load(); };
  const setDefault = async (a: Address) => { await api(`/addresses/${a.id}`, { method: "PATCH", body: { isDefault: true } }); await load(); };

  return (
    <PageShell>
      <AuthGuard>
        <section className="px-margin md:px-6 lg:px-12 pt-space-sm md:pt-10 pb-space-md md:max-w-7xl md:mx-auto">
          <div className="flex items-center gap-space-xs text-secondary mb-1"><span className="material-symbols-outlined text-[16px]">location_on</span><span className="font-label-md text-label-md tracking-wider uppercase font-semibold">Address Atelier</span></div>
          <div className="md:flex md:items-end md:justify-between md:gap-6"><div><h1 className="font-headline-lg-mobile md:text-headline-lg text-headline-lg-mobile text-primary tracking-tight">Saved Addresses</h1><p className="font-body-md text-body-md text-on-surface-variant mt-1">Manage your residential and bespoke gifting delivery locations</p></div></div>
        </section>

        <section className="px-margin md:px-6 lg:px-12 flex flex-col gap-space-md pb-8 md:pb-16 md:max-w-7xl md:mx-auto">
          <button onClick={openCreate} className="group relative w-full p-space-md md:p-5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-all text-left shadow-sm flex items-center justify-between overflow-hidden" type="button">
            <div className="flex items-center gap-space-md min-w-0">
              <div className="w-12 h-12 rounded-full bg-surface-container-highest flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-colors flex-shrink-0"><span className="material-symbols-outlined text-[24px]">add_location_alt</span></div>
              <div className="flex flex-col min-w-0"><span className="font-title-md text-title-md text-primary tracking-wide">Add New Delivery Location</span><span className="font-body-sm text-body-sm text-on-surface-variant truncate">Instant pincode verification &amp; geocoding</span></div>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant group-hover:translate-x-0.5 transition-transform text-[20px]">chevron_right</span>
          </button>

          <div className="md:grid md:grid-cols-2 md:gap-5 flex flex-col gap-space-md">
            {loading ? <p className="font-body text-body-md text-on-surface-variant py-8 text-center md:col-span-2">Loading addresses...</p> : addresses.map(a => (
              <article key={a.id} className="relative w-full rounded-xl bg-surface-container-lowest p-space-md md:p-5 shadow-[0_8px_24px_-4px_rgba(28,28,28,0.06)] flex flex-col gap-space-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-xs">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label-md text-label-md ${a.isDefault ? "bg-secondary-fixed text-on-secondary-fixed" : "bg-surface-container-high text-on-surface-variant"}`}>
                      {a.isDefault ? <><span className="material-symbols-outlined text-[13px]" style={{fontVariationSettings:"'FILL' 1"}}>star</span>Default • {a.label}</> : <><span className="material-symbols-outlined text-[13px]">{a.label.toLowerCase() === "office" ? "apartment" : "cottage"}</span>{a.label}</>}
                    </span>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-secondary"><span className="material-symbols-outlined text-[18px]">{a.label.toLowerCase() === "office" ? "apartment" : "cottage"}</span></div>
                </div>
                <div className="flex flex-col min-w-0 mt-0.5">
                  <h2 className="font-headline-sm text-headline-sm text-primary">{a.fullName}</h2>
                  <p className="font-body-md text-body-md text-on-surface-variant mt-1 leading-relaxed">{a.house}, {a.street}{a.landmark ? `, ${a.landmark}` : ""}, {a.city}, {a.state} – {a.pincode}</p>
                  <div className="flex items-center gap-space-xs mt-2 text-on-surface-variant"><span className="material-symbols-outlined text-[16px]">call</span><span className="font-price-md text-price-md text-primary tracking-normal">{a.phone}</span></div>
                </div>
                <div className="pt-space-xs mt-1 flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-space-sm flex-wrap">
                    {!a.isDefault && <button onClick={() => setDefault(a)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container-low text-secondary hover:bg-secondary-fixed/50 transition-colors font-label-lg text-label-lg" type="button"><span className="material-symbols-outlined text-[16px]">check_circle</span>Set as Default</button>}
                    <button onClick={() => openEdit(a)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container text-primary hover:bg-surface-container-highest transition-colors font-label-lg text-label-lg" type="button"><span className="material-symbols-outlined text-[16px]">edit</span>Edit</button>
                    <button onClick={() => remove(a.id)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-error hover:bg-error-container/30 transition-colors font-label-lg text-label-lg" type="button"><span className="material-symbols-outlined text-[16px]">delete_outline</span>Remove</button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="w-full rounded-xl bg-surface-container-low p-space-md flex items-center gap-space-md">
            <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-secondary flex-shrink-0"><span className="material-symbols-outlined text-[20px]">shield</span></div>
            <div className="flex flex-col min-w-0"><span className="font-label-md text-label-md uppercase tracking-wider text-secondary font-semibold">Flawless Courier Delivery</span><p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">Pincode validation ensures express delivery across 26,000+ Indian pincodes with tamper-evident artisanal packaging.</p></div>
          </div>
        </section>

        {creating && (
          <div className="fixed inset-0 z-[60] bg-primary/40 backdrop-blur-sm flex items-end justify-center" onClick={close}>
            <div className="w-full max-w-md bg-surface-container-lowest rounded-t-2xl p-space-md shadow-2xl max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-space-sm"><h3 className="font-headline-sm text-headline-sm text-primary">{editing ? "Edit Address" : "Add New Address"}</h3><button onClick={close} className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface"><span className="material-symbols-outlined text-[18px]">close</span></button></div>
              <form className="flex flex-col gap-space-sm" onSubmit={save}>
                <div className="grid grid-cols-2 gap-space-sm">
                  <input className="h-12 px-4 rounded-lg bg-surface-container-low font-body text-body-md" placeholder="Label (Home/Office)" value={form.label} onChange={e=>setForm({...form,label:e.target.value})} required />
                  <input className="h-12 px-4 rounded-lg bg-surface-container-low font-body text-body-md" placeholder="Full name" value={form.fullName} onChange={e=>setForm({...form,fullName:e.target.value})} required />
                </div>
                <input className="h-12 px-4 rounded-lg bg-surface-container-low font-body text-body-md" placeholder="Phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} required />
                <input className="h-12 px-4 rounded-lg bg-surface-container-low font-body text-body-md" placeholder="House / Flat No." value={form.house} onChange={e=>setForm({...form,house:e.target.value})} required />
                <input className="h-12 px-4 rounded-lg bg-surface-container-low font-body text-body-md" placeholder="Street / Area" value={form.street} onChange={e=>setForm({...form,street:e.target.value})} required />
                <input className="h-12 px-4 rounded-lg bg-surface-container-low font-body text-body-md" placeholder="Landmark (optional)" value={form.landmark} onChange={e=>setForm({...form,landmark:e.target.value})} />
                <div className="grid grid-cols-3 gap-space-sm">
                  <input className="h-12 px-4 rounded-lg bg-surface-container-low font-body text-body-md" placeholder="City" value={form.city} onChange={e=>setForm({...form,city:e.target.value})} required />
                  <input className="h-12 px-4 rounded-lg bg-surface-container-low font-body text-body-md" placeholder="State" value={form.state} onChange={e=>setForm({...form,state:e.target.value})} required />
                  <input className="h-12 px-4 rounded-lg bg-surface-container-low font-body text-body-md" placeholder="Pincode" value={form.pincode} onChange={e=>setForm({...form,pincode:e.target.value})} required />
                </div>
                <label className="flex items-center gap-2 font-body text-body-sm text-on-surface-variant"><input type="checkbox" checked={form.isDefault} onChange={e=>setForm({...form,isDefault:e.target.checked})} />Set as default address</label>
                {error && <p className="font-body text-body-sm text-error">{error}</p>}
                <button className="w-full h-12 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg uppercase tracking-wider" type="submit">Save Address</button>
              </form>
            </div>
          </div>
        )}
      </AuthGuard>
    </PageShell>
  );
}
