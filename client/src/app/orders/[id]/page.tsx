"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { PageShell } from "@/components/Shell";
import { AuthGuard } from "@/components/AuthGuard";
import { api } from "@/lib/api";
import { formatDate, formatINR } from "@/lib/format";
import { Order } from "@/types";

const steps = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"] as const;
const label: Record<string, string> = { PENDING: "Order Confirmed", CONFIRMED: "Confirmed", PROCESSING: "Atelier Blended & Wax-Sealed", SHIPPED: "Handed to Express Courier", OUT_FOR_DELIVERY: "Out for Delivery", DELIVERED: "Delivered to Doorstep" };

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (!params?.id) return; api<{ order: Order }>(`/orders/${params.id}`).then(r => setOrder(r.order)).catch(() => {}).finally(() => setLoading(false)); }, [params?.id]);

  return (
    <PageShell>
      <AuthGuard>
        {loading ? <div className="px-margin py-20 text-center font-body text-body-md text-on-surface-variant">Loading order...</div> : !order ? <div className="px-margin py-20 text-center font-body text-body-md text-on-surface-variant">Order not found.</div> : (
          <div className="flex flex-col w-full pb-8 md:pb-16 gap-5 md:gap-6">
            <div className="px-margin md:px-6 lg:px-12 pt-2 md:pt-8 flex items-center justify-between md:max-w-7xl md:mx-auto w-full">
              <div className="flex items-center gap-space-sm">
                <button aria-label="Go Back" onClick={() => router.back()} className="w-10 h-10 rounded-full bg-surface-container-low text-on-surface flex items-center justify-center shadow-sm active:scale-95 transition-transform" type="button"><span className="material-symbols-outlined text-[20px]">arrow_back</span></button>
                <div><div className="flex items-center gap-1.5"><span className="font-headline-sm md:text-headline-md text-headline-sm text-on-surface font-semibold tracking-wide">Order #{order.trackingId || order.id.slice(-8).toUpperCase()}</span><span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span></div><p className="font-body-sm text-body-sm text-on-surface-variant">Placed on {formatDate(order.createdAt)}</p></div>
              </div>
              <div className="w-10 h-10 rounded-full bg-surface-container-low text-on-surface-variant flex items-center justify-center shadow-sm"><span className="material-symbols-outlined text-[20px]">receipt_long</span></div>
            </div>

            <div className="md:grid md:grid-cols-12 md:gap-6 lg:gap-8 md:px-6 lg:px-12 md:max-w-7xl md:mx-auto w-full">
              <div className="md:col-span-8 flex flex-col gap-5 md:gap-6">
                <section className="mx-margin md:mx-0 rounded-xl md:rounded-2xl bg-surface-container-lowest p-5 md:p-8 shadow-sm space-y-5 md:space-y-6 relative overflow-hidden">
                  <div className="absolute -right-12 -top-12 w-40 h-40 bg-secondary-fixed/20 rounded-full blur-2xl pointer-events-none"></div>
                  <div className="flex items-start justify-between relative z-10">
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md uppercase tracking-wider font-semibold"><span className="material-symbols-outlined text-[13px]" style={{fontVariationSettings:"'FILL' 1"}}>local_shipping</span>{order.status.replace(/_/g, " ")}</span>
                      <h2 className="font-headline-md md:text-headline-lg text-headline-md text-on-surface mt-2">{order.status === "DELIVERED" ? "Delivered" : `Arriving by ${formatDate(order.estimatedDelivery)}`}</h2>
                      <p className="font-body-sm md:text-body-md text-body-sm text-on-surface-variant">Estimated delivery: {formatDate(order.estimatedDelivery)}</p>
                    </div>
                    <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-surface-container flex items-center justify-center text-secondary shadow-inner"><span className="material-symbols-outlined text-[26px] md:text-[30px]">local_shipping</span></div>
                  </div>
                  <div className="relative pl-6 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-surface-variant">
                    {steps.map((s, idx) => {
                      const currentIdx = Math.max(0, steps.indexOf(order.status as typeof steps[number]));
                      const done = idx <= currentIdx;
                      const active = idx === currentIdx;
                      return (
                        <div key={s} className={`relative flex items-start gap-3 ${!done ? "opacity-50" : ""}`}>
                          <div className={`absolute -left-6 top-0 w-6 h-6 rounded-full flex items-center justify-center ring-4 ring-surface-container-lowest ${done ? "bg-secondary text-on-secondary shadow-sm" : "bg-surface-container-high text-on-surface-variant"} ${active ? "bg-primary text-secondary-fixed ring-secondary/30 animate-pulse" : ""}`}>
                            {done && !active ? <span className="material-symbols-outlined text-[14px] font-bold">check</span> : <span className="w-2 h-2 rounded-full bg-current opacity-70"></span>}
                          </div>
                          <div className={`min-w-0 flex-1 ${active ? "bg-surface-container-low p-3.5 rounded-lg" : ""}`}>
                            <div className="flex items-center justify-between gap-3"><p className={`font-title-md text-title-md ${active ? "text-primary font-semibold" : "text-on-surface font-medium"}`}>{label[s]}</p><span className="font-body-sm text-body-sm text-on-surface-variant">{active ? formatDate(order.createdAt) : ""}</span></div>
                            <p className="font-body-sm text-body-sm text-on-surface-variant">{s === "SHIPPED" ? `Tracking: ${order.trackingId || "Pending"}` : s === "DELIVERED" ? "Sealed olfactory delivery confirmation." : "Status updated from atelier dispatch system."}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="mx-margin md:mx-0 space-y-3">
                  <div className="flex items-center justify-between"><h3 className="font-headline-sm text-headline-sm text-on-surface">Artisanal Package Contents</h3><span className="font-label-md text-label-md uppercase tracking-wider text-secondary font-medium">{order.items.length} Items</span></div>
                  <div className="space-y-2.5">
                    {order.items.map(item => (
                      <div key={item.id} className="flex items-center gap-3 md:gap-4 bg-surface-container-lowest p-3.5 md:p-4 rounded-xl shadow-sm">
                        <div className="w-16 h-20 md:w-20 md:h-24 rounded-lg overflow-hidden bg-surface-container-low flex-shrink-0 relative">{/* eslint-disable-next-line @next/next/no-img-element */}<img className="w-full h-full object-cover" alt={item.productName} src={item.productImage} /><span className="absolute bottom-1 left-1 bg-primary/80 backdrop-blur-sm text-on-primary text-[9px] font-label-md px-1 py-0.5 rounded">{item.volume}ml</span></div>
                        <div className="flex-1 min-w-0"><span className="font-label-md text-label-md text-secondary uppercase tracking-widest block">{item.concentration}</span><h4 className="font-title-md md:text-title-lg text-title-md text-on-surface truncate">{item.productName}</h4><div className="flex items-center justify-between mt-1"><span className="font-body-sm text-body-sm text-on-surface-variant">Qty: {item.quantity}</span><span className="font-price-md text-price-md text-on-surface">{formatINR(item.price * item.quantity)}</span></div></div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <div className="md:col-span-4 flex flex-col gap-5 md:gap-6 mt-5 md:mt-0">
                <section className="mx-margin md:mx-0 bg-surface-container-lowest p-4 md:p-5 rounded-xl shadow-sm space-y-3 md:sticky md:top-32">
                  <div className="flex items-center justify-between"><div className="flex items-center gap-2"><span className="material-symbols-outlined text-secondary text-[20px]">location_on</span><h3 className="font-title-md text-title-md text-on-surface font-semibold">Destination Address</h3></div><span className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-label-md text-label-md">{order.address.label}</span></div>
                  <div className="pl-7 space-y-1"><p className="font-title-md text-title-md text-on-surface font-semibold">{order.address.fullName}</p><p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{order.address.house}, {order.address.street}{order.address.landmark ? `, ${order.address.landmark}` : ""},<br />{order.address.city}, {order.address.state} — {order.address.pincode}</p><div className="pt-1 flex items-center gap-2 text-on-surface font-body-sm text-body-sm"><span className="material-symbols-outlined text-[16px] text-secondary">call</span><span>{order.address.phone}</span></div></div>
                </section>

                <section className="mx-margin md:mx-0 bg-surface-container-lowest p-4 md:p-5 rounded-xl shadow-sm space-y-3">
                  <div className="flex items-center justify-between"><h3 className="font-title-md text-title-md text-on-surface font-semibold">Payment Details</h3><span className="inline-flex items-center gap-1 text-secondary font-label-md text-label-md uppercase font-semibold"><span className="material-symbols-outlined text-[15px]" style={{fontVariationSettings:"'FILL' 1"}}>verified</span>{order.paymentStatus}</span></div>
                  <div className="space-y-2 text-body-sm font-body-sm">
                    <div className="flex justify-between text-on-surface-variant"><span>Items Subtotal</span><span className="font-price-md text-on-surface">{formatINR(order.subtotal)}</span></div>
                    <div className="flex justify-between text-on-surface-variant"><span>Discount</span><span className="font-price-md text-secondary">-{formatINR(order.discount)}</span></div>
                    <div className="flex justify-between text-on-surface-variant"><span>Shipping</span><span className="font-price-md text-secondary uppercase font-semibold">{order.shippingCost === 0 ? "Free" : formatINR(order.shippingCost)}</span></div>
                    <div className="pt-2 flex justify-between items-baseline"><div><span className="font-title-md text-title-md text-on-surface font-bold">Total</span><p className="font-label-md text-label-md text-on-surface-variant">Via {order.paymentMethod}</p></div><span className="font-price-lg text-price-lg text-on-surface font-bold">{formatINR(order.total)}</span></div>
                  </div>
                </section>

                <section className="mx-margin md:mx-0"><Link href="/orders" className="w-full h-12 rounded-lg bg-surface-container text-primary hover:bg-surface-container-highest font-label-lg text-label-lg uppercase tracking-wider flex items-center justify-center gap-2 transition-all">Back to Orders</Link></section>
              </div>
            </div>
          </div>
        )}
      </AuthGuard>
    </PageShell>
  );
}
