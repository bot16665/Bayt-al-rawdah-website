"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PageShell } from "@/components/Shell";
import { AuthGuard } from "@/components/AuthGuard";
import { api } from "@/lib/api";
import { formatDate, formatINR } from "@/lib/format";
import { Order } from "@/types";

export default function OrderSuccessPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!params?.id) return;
    setLoading(true);
    setError("");
    api<{ order: Order }>(`/orders/${params.id}`)
      .then(r => setOrder(r.order))
      .catch(err => setError(err instanceof Error ? err.message : "Unable to load this order"))
      .finally(() => setLoading(false));
  }, [params?.id]);

  return (
    <PageShell>
      <AuthGuard>
        {loading ? (
          <div className="px-margin py-24 text-center font-body text-body-md text-on-surface-variant">Loading order confirmation...</div>
        ) : !order ? (
          <div className="px-margin py-24 flex flex-col items-center gap-4 text-center">
            <span className="material-symbols-outlined text-[40px] text-secondary">receipt_long</span>
            <h1 className="font-headline-sm text-headline-sm text-primary">Order unavailable</h1>
            <p className="font-body text-body-md text-on-surface-variant">{error || "We could not load this order."}</p>
            <Link href="/orders" className="h-11 px-6 inline-flex items-center justify-center rounded-lg bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider">View My Orders</Link>
          </div>
        ) : (
        <div className="px-margin md:px-6 lg:px-12 pb-8 md:pb-16 flex flex-col w-full md:max-w-5xl md:mx-auto md:pt-8">
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-80 h-80 bg-secondary-container/20 rounded-full blur-3xl pointer-events-none -z-10"></div>
          <div className="flex flex-col items-center justify-center pt-space-md pb-space-sm text-center relative">
            <div className="relative w-28 h-28 md:w-32 md:h-32 flex items-center justify-center">
              <svg className="absolute inset-0 w-full h-full text-secondary" fill="none" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><path d="M22 28C20 22 25 15 32 17C37 18 41 24 37 30C33 34 24 32 22 28Z" fill="#fed894" fillOpacity="0.85" transform="rotate(-15 28 24)"></path><path d="M88 20C92 16 99 18 101 24C102 29 97 34 91 33C86 31 85 24 88 20Z" fill="#e6c180" fillOpacity="0.9" transform="rotate(25 93 25)"></path><circle cx="16" cy="62" fill="#755a23" fillOpacity="0.75" r="2.5"></circle><circle cx="102" cy="74" fill="#fed894" r="3"></circle><polygon fill="#755a23" fillOpacity="0.9" points="58,6 61,12 67,14 62,18 64,24 58,20 53,24 55,18 50,14 56,12"></polygon></svg>
              <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-full bg-secondary text-surface shadow-xl flex items-center justify-center p-1.5"><div className="w-full h-full rounded-full bg-primary flex items-center justify-center text-secondary-fixed shadow-inner"><span className="material-symbols-outlined text-[36px] md:text-[42px]" style={{fontVariationSettings:"'FILL' 1"}}>verified</span></div><div className="absolute -bottom-1 bg-secondary text-surface-container-lowest text-[9px] font-label-md px-2 py-0.5 rounded-full shadow-sm tracking-wider uppercase">Authentic</div></div>
            </div>
            <span className="inline-flex items-center gap-1.5 mt-space-sm px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-md text-label-md tracking-wider uppercase"><span className="material-symbols-outlined text-[13px]">arrow_back_ios_new</span> Order Confirmed</span>
            <h1 className="font-headline-lg-mobile md:text-display-lg text-headline-lg-mobile text-primary font-normal mt-space-xs tracking-tight">Thank You for Your Order{order ? `, ${order.address.fullName.split(" ")[0]}` : ""}</h1>
            <p className="font-body-md md:text-body-lg text-body-md text-on-surface-variant max-w-xl mt-1.5 leading-relaxed">Your flacons are now being carefully prepared and hand-numbered at our atelier.</p>
          </div>

          <div className="md:grid md:grid-cols-12 md:gap-6 md:items-start">
            <div className="md:col-span-7 flex flex-col gap-space-md">
              <div className="w-full rounded-xl bg-gradient-to-r from-secondary-container/90 via-secondary-fixed to-secondary-container p-4 md:p-5 shadow-sm text-on-secondary-container flex items-center justify-between gap-3">
                <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-surface-container-lowest/80 text-secondary flex items-center justify-center flex-shrink-0 shadow-sm"><span className="material-symbols-outlined text-[22px]" style={{fontVariationSettings:"'FILL' 1"}}>stars</span></div><div className="flex flex-col min-w-0"><span className="font-label-md text-label-md tracking-wider uppercase text-on-secondary-fixed-variant">Royal Patron Tier</span><span className="font-title-md text-title-md text-on-secondary-fixed truncate font-semibold">🎉 +250 Rawdah Royal Points</span></div></div>
                <span className="font-label-md text-[11px] font-bold text-secondary bg-surface-container-lowest px-2.5 py-1 rounded-full flex-shrink-0">Tier II</span>
              </div>

              {order && (
                <div className="flex flex-col gap-space-sm">
                  <div className="flex items-center justify-between"><h2 className="font-headline-sm text-headline-sm text-primary">Atelier Allocation ({order.items.length} Flacons)</h2><span className="font-label-md text-label-md text-secondary font-medium uppercase tracking-wider">Inspected</span></div>
                  {order.items.map(item => (
                    <div key={item.id} className="w-full bg-surface-container-lowest rounded-xl p-3 md:p-4 shadow-sm flex items-center gap-3">
                      <div className="w-16 h-20 md:w-20 md:h-24 rounded-lg bg-surface-container flex-shrink-0 overflow-hidden relative">{/* eslint-disable-next-line @next/next/no-img-element */}<img className="w-full h-full object-cover" alt={item.productName} src={item.productImage} /></div>
                      <div className="flex flex-col flex-1 min-w-0"><span className="font-label-md text-[10px] text-on-surface-variant uppercase tracking-wider">{item.concentration} • {item.volume}ml</span><h3 className="font-title-md text-title-md text-primary font-medium truncate">{item.productName}</h3><div className="flex items-center justify-between mt-1"><span className="font-body-sm text-body-sm text-on-surface-variant">Qty: {item.quantity}</span><span className="font-price-md text-price-md text-primary">{formatINR(item.price * item.quantity)}</span></div></div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="md:col-span-5 flex flex-col gap-space-md mt-space-md md:mt-0">
              <div className="w-full rounded-xl bg-surface-container-lowest p-space-md shadow-[0_8px_24px_-4px_rgba(28,28,28,0.06)] flex flex-col gap-space-sm">
                <div className="flex items-center justify-between pb-space-xs"><div className="flex flex-col"><span className="font-label-md text-label-md text-on-surface-variant tracking-wider uppercase">Order Identifier</span><span className="font-price-md text-price-md text-primary tracking-wide">#{order?.trackingId || params.id?.slice(-8).toUpperCase()}</span></div><div className="flex flex-col text-right"><span className="font-label-md text-label-md text-on-surface-variant tracking-wider uppercase">Order Placed</span><span className="font-body-md text-body-md text-on-surface font-medium">{order ? formatDate(order.createdAt) : "-"}</span></div></div>
                <div className="flex items-center justify-between pt-space-xs bg-surface-container-low rounded-lg p-3"><div className="flex items-center gap-2"><div className="w-7 h-7 rounded-full bg-surface-container-highest flex items-center justify-center text-primary"><span className="material-symbols-outlined text-[16px]">account_balance_wallet</span></div><div className="flex flex-col"><span className="font-body-sm text-body-sm text-on-surface-variant leading-none">Payment Method</span><span className="font-label-md text-label-md text-primary font-medium mt-0.5">{order?.paymentMethod || "Pending"} ({order?.paymentStatus || "PENDING"})</span></div></div><div className="text-right"><span className="font-price-lg text-price-lg text-primary">{order ? formatINR(order.total) : "-"}</span></div></div>
                <div className="flex items-start gap-3 mt-1 pt-1"><div className="w-8 h-8 rounded-full bg-secondary-container/40 text-secondary flex items-center justify-center flex-shrink-0 mt-0.5"><span className="material-symbols-outlined text-[18px]">local_shipping</span></div><div className="flex flex-col min-w-0"><span className="font-label-md text-label-md text-secondary font-medium tracking-wider uppercase">Express Insured Courier</span><span className="font-title-md text-title-md text-primary font-semibold">Estimated arrival by {order ? formatDate(order.estimatedDelivery) : "-"}</span><span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{order ? `${order.address.house}, ${order.address.street}, ${order.address.city}, ${order.address.state} ${order.address.pincode}` : ""}</span></div></div>
              </div>

              <div className="flex flex-col gap-3">
                <Link href={order ? `/orders/${order.id}` : "/orders"} className="w-full h-12 bg-primary text-on-primary rounded-lg font-label-lg text-label-lg tracking-wider uppercase flex items-center justify-center gap-2 shadow-md active:scale-[0.99] transition-all"><span className="material-symbols-outlined text-[18px]">location_searching</span>Track Order Status</Link>
                <Link href="/collection" className="w-full h-12 bg-surface-container text-primary hover:bg-surface-container-highest rounded-lg font-label-lg text-label-lg tracking-wider uppercase flex items-center justify-center gap-2 transition-all"><span className="material-symbols-outlined text-[18px]">travel_explore</span>Continue Exploring Fragrances</Link>
              </div>
            </div>
          </div>
        </div>
        )}
      </AuthGuard>
    </PageShell>
  );
}
