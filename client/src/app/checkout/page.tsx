"use client";
import { useEffect, useMemo, useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { PageShell } from "@/components/Shell";
import { AuthGuard } from "@/components/AuthGuard";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { formatINR } from "@/lib/format";
import { PRIVILEGE_CODE, computePricing, readPrivilegeApplied } from "@/lib/pricing";
import { Address } from "@/types";

const pincodeMap: Record<string, { city: string; state: string }> = {
  "400001": { city: "Mumbai", state: "Maharashtra" },
  "110001": { city: "New Delhi", state: "Delhi" },
  "560001": { city: "Bengaluru", state: "Karnataka" },
  "500001": { city: "Hyderabad", state: "Telangana" },
};

type RazorpayResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};
type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string; contact: string };
  notes?: Record<string, string>;
  theme?: { color: string };
  handler: (response: RazorpayResponse) => void | Promise<void>;
  modal?: { ondismiss?: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

export default function CheckoutPage() {
  const { cart, refresh } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string>("");
  const [showSummary, setShowSummary] = useState(false);
  const [payment, setPayment] = useState<"UPI" | "CARD" | "NETBANKING" | "COD">("COD");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ firstName: user?.firstName || "", lastName: user?.lastName || "", email: user?.email || "", phone: user?.phone || "", pincode: "400001", city: "Mumbai", state: "Maharashtra", house: "", street: "", landmark: "", saveAddress: true });
  const [whatsapp, setWhatsapp] = useState(true);
  const [couponApplied, setCouponApplied] = useState(true);
  const [scriptReady, setScriptReady] = useState(false);

  useEffect(() => { setCouponApplied(readPrivilegeApplied()); }, []);
  useEffect(() => { if (typeof window !== "undefined" && window.Razorpay) setScriptReady(true); }, []);

  useEffect(() => { setForm(f => ({ ...f, firstName: user?.firstName || f.firstName, lastName: user?.lastName || f.lastName, email: user?.email || f.email, phone: user?.phone || f.phone })); }, [user]);
  useEffect(() => { api<{ addresses: Address[] }>("/addresses").then(r => { setAddresses(r.addresses); const def = r.addresses.find(a => a.isDefault) || r.addresses[0]; if (def) setSelectedAddress(def.id); }).catch(() => {}); }, []);

  const items = useMemo(() => cart?.items || [], [cart?.items]);
  const subtotal = useMemo(() => items.reduce((s, i) => s + i.product.price * i.quantity, 0), [items]);
  const { discount, shipping, total } = useMemo(() => computePricing(subtotal, couponApplied), [subtotal, couponApplied]);

  const onPincode = (val: string) => {
    const p = val.replace(/\D/g, "").slice(0, 6);
    const match = pincodeMap[p];
    setForm(f => ({ ...f, pincode: p, city: match?.city || f.city, state: match?.state || f.state }));
  };

  const resolveAddressId = async () => {
    if (selectedAddress) return selectedAddress;
    if (!form.firstName || !form.lastName) throw new Error("Please enter contact details.");
    if (!form.house || !form.street || !form.pincode || !form.city || !form.state) throw new Error("Please complete the shipping address.");
    const res = await api<{ address: Address }>("/addresses", {
      method: "POST",
      body: {
        label: "Home",
        fullName: `${form.firstName} ${form.lastName}`.trim() || "Customer",
        phone: form.phone || user?.phone || "",
        house: form.house, street: form.street, landmark: form.landmark || null,
        city: form.city, state: form.state, pincode: form.pincode, isDefault: form.saveAddress,
      },
    });
    return res.address.id;
  };

  const placeOrder = async () => {
    setError("");
    if (items.length === 0) return setError("Your bag is empty.");
    setLoading(true);
    try {
      const addressId = await resolveAddressId();

      // COD keeps the original pending-order flow unchanged.
      if (payment === "COD") {
        const res = await api<{ order: { id: string } }>("/orders", {
          method: "POST",
          body: { addressId, paymentMethod: payment, couponCode: couponApplied ? PRIVILEGE_CODE : undefined },
        });
        await refresh();
        router.push(`/order-success/${res.order.id}`);
        return;
      }

      if (!window.Razorpay) throw new Error("Secure checkout is still loading. Please try again in a moment.");

      // Amount is calculated from the real cart on the server; the client never sends a price.
      const orderRes = await api<{ orderId: string; amount: number; currency: string; keyId: string }>("/payments/create-order", {
        method: "POST",
        body: { addressId, paymentMethod: payment, couponCode: couponApplied ? PRIVILEGE_CODE : undefined },
      });

      let handled = false;
      const razorpay = new window.Razorpay({
        key: orderRes.keyId,
        amount: orderRes.amount,
        currency: orderRes.currency,
        name: "Bayt Al Rawdah",
        description: `Order ${orderRes.orderId}`,
        order_id: orderRes.orderId,
        prefill: {
          name: `${form.firstName} ${form.lastName}`.trim() || "Customer",
          email: form.email || user?.email || "",
          contact: form.phone || user?.phone || "",
        },
        notes: { orderId: orderRes.orderId, addressId },
        theme: { color: "#755a23" },
        handler: async (response) => {
          if (handled) return;
          handled = true;
          setLoading(true);
          setError("");
          try {
            const verified = await api<{ success: boolean; orderId: string | null; paymentId: string; amount: number }>("/payments/verify", {
              method: "POST",
              body: {
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              },
            });
            await refresh();
            const params = new URLSearchParams({
              paymentId: verified.paymentId,
              amount: String(verified.amount),
              ...(verified.orderId ? { orderId: verified.orderId } : {}),
            });
            router.push(`/payment-success?${params.toString()}`);
          } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "Payment verification failed";
            router.push(`/payment-failure?${new URLSearchParams({ orderId: orderRes.orderId, reason: "verification_failed", message }).toString()}`);
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            if (!handled) {
              router.push(`/payment-failure?${new URLSearchParams({ orderId: orderRes.orderId, reason: "closed" }).toString()}`);
            }
          },
        },
      });
      razorpay.open();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to start payment");
    } finally {
      setLoading(false);
    }
  };

  const actionLabel = loading
    ? "Please wait..."
    : payment === "COD"
      ? `Place Order • ${formatINR(total)}`
      : scriptReady
        ? `Pay • ${formatINR(total)}`
        : "Loading secure checkout...";

  const paymentOptions: { id: "UPI" | "CARD" | "NETBANKING" | "COD"; title: string; subtitle: string; icon: string; chips?: string[] }[] = [
    { id: "UPI", title: "UPI (GPay, PhonePe, Paytm)", subtitle: "Instant & zero convenience fee", icon: "qr_code_2", chips: ["GPay", "PhonePe", "Paytm"] },
    { id: "CARD", title: "Credit / Debit Card", subtitle: "Visa, Mastercard, RuPay & Amex", icon: "credit_card" },
    { id: "NETBANKING", title: "Netbanking", subtitle: "HDFC, ICICI, SBI, Axis & more", icon: "account_balance" },
    { id: "COD", title: "Cash on Delivery", subtitle: "COD available at your doorstep", icon: "payments" },
  ];

  const Summary = ({ desktop = false }: { desktop?: boolean }) => (
    <section className={`w-full bg-surface-container-lowest rounded-xl ${desktop ? "p-space-lg shadow-md" : "p-space-md shadow-sm"}`}>
      {!desktop && (
        <button aria-controls="order-summary-panel" aria-expanded={showSummary} onClick={() => setShowSummary(v => !v)} className="w-full flex items-center justify-between gap-space-sm" id="order-summary-toggle" type="button">
          <div className="flex items-center gap-space-xs min-w-0"><span className="material-symbols-outlined text-[20px] text-secondary shrink-0">shopping_bag</span><span className="font-title-md text-title-md text-on-surface truncate">Order Summary • {items.length} items</span></div>
          <div className="flex items-center gap-space-xs shrink-0"><span className="font-price-md text-price-md text-on-surface">{formatINR(total)}</span><span className={`material-symbols-outlined text-[20px] text-on-surface-variant transition-transform ${showSummary ? "rotate-180" : ""}`} id="order-summary-chevron">expand_more</span></div>
        </button>
      )}
      {desktop && <div className="flex items-center justify-between mb-space-md"><div className="flex items-center gap-space-xs"><span className="material-symbols-outlined text-[20px] text-secondary">shopping_bag</span><h2 className="font-headline-sm text-headline-sm text-on-surface">Order Summary</h2></div><span className="font-label-md text-label-md text-on-surface-variant uppercase">{items.length} items</span></div>}
      {(desktop || showSummary) && (
        <div className={`${desktop ? "" : "mt-space-sm pt-space-sm"} flex flex-col gap-space-sm`} id={desktop ? undefined : "order-summary-panel"}>
          {items.map(item => (
            <div key={item.id} className="flex justify-between gap-3 font-body-sm text-body-sm text-on-surface-variant">
              <span className="truncate pr-2">{item.product.name} × {item.quantity}</span>
              <span className="text-on-surface shrink-0">{formatINR(item.product.price * item.quantity)}</span>
            </div>
          ))}
          <div className="h-px bg-surface-container-high my-1"></div>
          <div className="flex justify-between font-body-sm text-body-sm text-on-surface-variant"><span>Subtotal</span><span className="text-on-surface">{formatINR(subtotal)}</span></div>
          <div className="flex justify-between font-body-sm text-body-sm text-on-surface-variant"><span>Discount</span><span className="text-secondary">-{formatINR(discount)}</span></div>
          <div className="flex justify-between font-body-sm text-body-sm text-on-surface-variant"><span>Shipping</span><span className="text-secondary">{shipping === 0 ? "Free" : formatINR(shipping)}</span></div>
          <div className="h-px bg-surface-container-high my-1"></div>
          <div className="flex justify-between items-baseline"><span className="font-title-md text-title-md text-on-surface">Total</span><span className="font-price-lg text-price-lg text-on-surface font-bold">{formatINR(total)}</span></div>
          <p className="font-body-sm text-[11px] text-on-surface-variant text-right -mt-1">Inclusive of all domestic duties and taxes</p>
        </div>
      )}
    </section>
  );

  return (
    <PageShell>
      <AuthGuard>
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="afterInteractive"
          onLoad={() => setScriptReady(true)}
        />
        <div className="flex flex-col w-full px-margin md:px-6 lg:px-12 pb-space-xl gap-space-md md:max-w-7xl md:mx-auto md:pt-8">
          <div className="md:hidden"><Summary /></div>

          <div className="md:grid md:grid-cols-12 md:gap-8 lg:gap-10 md:items-start">
            <div className="md:col-span-7 lg:col-span-8 flex flex-col gap-space-md">
              <section className="w-full bg-surface-container-lowest rounded-xl p-space-md md:p-space-lg shadow-sm flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-sm"><span className="w-7 h-7 rounded-full bg-primary text-on-primary font-label-md text-label-md flex items-center justify-center shrink-0">1</span><h2 className="font-headline-sm text-headline-sm text-on-surface">Contact Details</h2></div>
                  <span className="font-label-md text-label-md text-secondary uppercase">Step 1 of 3</span>
                </div>
                <div className="flex flex-col gap-space-sm">
                  <div className="grid grid-cols-2 gap-space-sm">
                    <div className="flex flex-col gap-space-xs"><label className="font-label-md text-label-md text-on-surface-variant uppercase" htmlFor="first-name">First Name</label><input className="w-full h-12 px-space-md rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:bg-surface-container transition-colors" id="first-name" value={form.firstName} onChange={e=>setForm({...form, firstName:e.target.value})} placeholder="Aarav" type="text" /></div>
                    <div className="flex flex-col gap-space-xs"><label className="font-label-md text-label-md text-on-surface-variant uppercase" htmlFor="last-name">Last Name</label><input className="w-full h-12 px-space-md rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:bg-surface-container transition-colors" id="last-name" value={form.lastName} onChange={e=>setForm({...form, lastName:e.target.value})} placeholder="Sharma" type="text" /></div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-space-sm">
                    <div className="flex flex-col gap-space-xs"><label className="font-label-md text-label-md text-on-surface-variant uppercase" htmlFor="email">Email Address</label><input className="w-full h-12 px-space-md rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:bg-surface-container transition-colors" id="email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} placeholder="aarav@example.com" type="email" /></div>
                    <div className="flex flex-col gap-space-xs"><label className="font-label-md text-label-md text-on-surface-variant uppercase" htmlFor="mobile">Mobile Number</label><div className="flex gap-space-xs"><div className="h-12 px-space-sm rounded-lg bg-surface-container-low flex items-center justify-center shrink-0"><span className="font-body-md text-body-md text-on-surface font-medium">+91</span></div><input className="w-full h-12 px-space-md rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:bg-surface-container transition-colors" id="mobile" maxLength={10} value={form.phone.replace(/^\+91/, "")} onChange={e=>setForm({...form, phone:e.target.value})} placeholder="9876543210" type="tel" /></div></div>
                  </div>
                  <label className="flex items-center gap-space-sm pt-space-xs cursor-pointer select-none"><input checked={whatsapp} onChange={e=>setWhatsapp(e.target.checked)} className="sr-only peer" id="whatsapp-updates" type="checkbox" /><span className="w-5 h-5 rounded bg-surface-container peer-checked:bg-primary flex items-center justify-center transition-colors shrink-0"><span className="material-symbols-outlined text-[14px] text-secondary-fixed">check</span></span><span className="font-body-sm text-body-sm text-on-surface-variant">Send order &amp; dispatch updates on WhatsApp</span></label>
                </div>
              </section>

              <section className="w-full bg-surface-container-lowest rounded-xl p-space-md md:p-space-lg shadow-sm flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-sm"><span className="w-7 h-7 rounded-full bg-primary text-on-primary font-label-md text-label-md flex items-center justify-center shrink-0">2</span><h2 className="font-headline-sm text-headline-sm text-on-surface">Shipping Address</h2></div>
                  <span className="font-label-md text-label-md text-secondary uppercase">Step 2 of 3</span>
                </div>
                {addresses.length > 0 && (
                  <div className="flex flex-col gap-space-sm">
                    {addresses.map(a => (
                      <label key={a.id} className={`flex items-start gap-space-sm p-space-sm md:p-space-md rounded-lg cursor-pointer transition-colors ${selectedAddress === a.id ? "bg-secondary-container/40" : "bg-surface-container-low"}`}>
                        <input type="radio" name="address" className="sr-only" checked={selectedAddress === a.id} onChange={() => setSelectedAddress(a.id)} />
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${selectedAddress === a.id ? "bg-primary" : "bg-surface-container-highest"}`}>{selectedAddress === a.id && <span className="w-2 h-2 rounded-full bg-secondary-fixed" />}</span>
                        <div className="min-w-0"><div className="flex items-center gap-2"><span className="font-title-md text-title-md text-on-surface">{a.label}</span>{a.isDefault && <span className="font-label-md text-[10px] uppercase text-secondary">Default</span>}</div><p className="font-body-sm text-body-sm text-on-surface-variant">{a.fullName}, {a.house}, {a.street}, {a.city}, {a.state} - {a.pincode}</p></div>
                      </label>
                    ))}
                    <button type="button" onClick={() => setSelectedAddress("")} className="font-label-md text-label-md text-secondary uppercase self-start">+ Use new address</button>
                  </div>
                )}
                {!selectedAddress && (
                  <div className="flex flex-col gap-space-sm">
                    <div className="flex flex-col gap-space-xs"><div className="flex items-center justify-between"><label className="font-label-md text-label-md text-on-surface-variant uppercase" htmlFor="pincode">6-Digit Pincode</label><span className="font-body-sm text-body-sm text-secondary flex items-center gap-space-xs" id="pincode-status"><span className="material-symbols-outlined text-[15px]" style={{fontVariationSettings:"'FILL' 1"}}>check_circle</span>{form.city}, {form.state}</span></div><input className="w-full h-12 px-space-md rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:bg-surface-container transition-colors" id="pincode" inputMode="numeric" maxLength={6} value={form.pincode} onChange={e=>onPincode(e.target.value)} placeholder="400001" type="text" /></div>
                    <div className="grid grid-cols-2 gap-space-sm"><div className="flex flex-col gap-space-xs"><label className="font-label-md text-label-md text-on-surface-variant uppercase" htmlFor="city">City</label><input className="w-full h-12 px-space-md rounded-lg bg-surface-container text-on-surface font-body-md text-body-md focus:outline-none" id="city" readOnly type="text" value={form.city} /></div><div className="flex flex-col gap-space-xs"><label className="font-label-md text-label-md text-on-surface-variant uppercase" htmlFor="state">State</label><input className="w-full h-12 px-space-md rounded-lg bg-surface-container text-on-surface font-body-md text-body-md focus:outline-none" id="state" readOnly type="text" value={form.state} /></div></div>
                    <div className="flex flex-col gap-space-xs"><label className="font-label-md text-label-md text-on-surface-variant uppercase" htmlFor="house-no">House / Flat No.</label><input className="w-full h-12 px-space-md rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:bg-surface-container transition-colors" id="house-no" value={form.house} onChange={e=>setForm({...form, house:e.target.value})} placeholder="Flat 402, Sea Breeze" type="text" /></div>
                    <div className="flex flex-col gap-space-xs"><label className="font-label-md text-label-md text-on-surface-variant uppercase" htmlFor="street">Street / Area</label><input className="w-full h-12 px-space-md rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:bg-surface-container transition-colors" id="street" value={form.street} onChange={e=>setForm({...form, street:e.target.value})} placeholder="Marine Drive, Fort" type="text" /></div>
                    <div className="flex flex-col gap-space-xs"><label className="font-label-md text-label-md text-on-surface-variant uppercase" htmlFor="landmark">Landmark (Optional)</label><input className="w-full h-12 px-space-md rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:bg-surface-container transition-colors" id="landmark" value={form.landmark} onChange={e=>setForm({...form, landmark:e.target.value})} placeholder="Near Flora Fountain" type="text" /></div>
                  </div>
                )}
              </section>

              <section className="w-full bg-surface-container-lowest rounded-xl p-space-md md:p-space-lg shadow-sm flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-sm"><span className="w-7 h-7 rounded-full bg-primary text-on-primary font-label-md text-label-md flex items-center justify-center shrink-0">3</span><h2 className="font-headline-sm text-headline-sm text-on-surface">Payment Method</h2></div>
                  <span className="font-label-md text-label-md text-secondary uppercase">Step 3 of 3</span>
                </div>
                <div className="flex flex-col gap-space-sm" id="payment-methods">
                  {paymentOptions.map(opt => {
                    const active = payment === opt.id;
                    return (
                      <label key={opt.id} className={`payment-option flex flex-col gap-space-sm p-space-sm md:p-space-md rounded-lg cursor-pointer transition-colors ${active ? "bg-secondary-container/40" : "bg-surface-container-low"}`}>
                        <div className="flex items-center justify-between gap-space-sm">
                          <div className="flex items-center gap-space-sm min-w-0">
                            <input checked={active} onChange={() => setPayment(opt.id)} className="sr-only" name="payment" type="radio" value={opt.id} />
                            <span className={`radio-dot w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${active ? "bg-primary" : "bg-surface-container-highest"}`}>{active && <span className="w-2 h-2 rounded-full bg-secondary-fixed" />}</span>
                            <div className="flex flex-col min-w-0"><span className="font-title-md text-title-md text-on-surface">{opt.title}</span><span className="font-body-sm text-body-sm text-on-surface-variant">{opt.subtitle}</span></div>
                          </div>
                          <span className={`material-symbols-outlined text-[22px] shrink-0 ${active ? "text-secondary" : "text-on-surface-variant"}`}>{opt.icon}</span>
                        </div>
                        {opt.chips && <div className="flex items-center gap-space-xs pl-7">{opt.chips.map(c => <span key={c} className="px-space-sm py-space-xs rounded-full bg-surface-container-lowest font-label-md text-label-md text-on-surface">{c}</span>)}</div>}
                      </label>
                    );
                  })}
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {payment === "COD"
                    ? "Your order will be placed with a pending payment status and confirmed on delivery."
                    : scriptReady
                      ? "You will be redirected to Razorpay's secure checkout. Your order is created only after payment is captured."
                      : "Loading secure Razorpay checkout..."}
                </p>
              </section>

              <section className="w-full bg-surface-container-low rounded-xl p-space-sm grid grid-cols-3 gap-space-xs text-center">
                <div className="flex flex-col items-center gap-space-xs p-space-xs"><span className="material-symbols-outlined text-[20px] text-secondary">lock</span><span className="font-label-md text-label-md text-on-surface-variant leading-tight">Secure Payment</span></div>
                <div className="flex flex-col items-center gap-space-xs p-space-xs"><span className="material-symbols-outlined text-[20px] text-secondary">local_shipping</span><span className="font-label-md text-label-md text-on-surface-variant leading-tight">Pan-India Delivery</span></div>
                <div className="flex flex-col items-center gap-space-xs p-space-xs"><span className="material-symbols-outlined text-[20px] text-secondary">fact_check</span><span className="font-label-md text-label-md text-on-surface-variant leading-tight">Order Confirmation</span></div>
              </section>

              {error && <p className="font-body text-body-sm text-error">{error}</p>}
              <button disabled={loading || items.length === 0 || (payment !== "COD" && !scriptReady)} className="md:hidden w-full h-12 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg uppercase tracking-wider flex items-center justify-center gap-space-sm shadow-md active:scale-[0.99] transition-transform disabled:opacity-60" id="place-order-btn" onClick={placeOrder} type="button">
                <span>{actionLabel}</span>
                <span className="material-symbols-outlined text-[18px] text-secondary-fixed">arrow_forward</span>
              </button>
            </div>

            <div className="hidden md:flex md:col-span-5 lg:col-span-4 flex-col gap-space-md sticky top-32">
              <Summary desktop />
              {error && <p className="font-body text-body-sm text-error">{error}</p>}
              <button disabled={loading || items.length === 0 || (payment !== "COD" && !scriptReady)} className="w-full h-12 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg uppercase tracking-wider flex items-center justify-center gap-space-sm shadow-md hover:bg-primary-container active:scale-[0.99] transition-all disabled:opacity-60" onClick={placeOrder} type="button">
                <span>{actionLabel}</span>
                <span className="material-symbols-outlined text-[18px] text-secondary-fixed">arrow_forward</span>
              </button>
              <p className="font-body-sm text-[11px] text-on-surface-variant text-center">Secure checkout • {payment === "COD" ? "Pay on delivery" : "Powered by Razorpay"}</p>
            </div>
          </div>
        </div>
      </AuthGuard>
    </PageShell>
  );
}
