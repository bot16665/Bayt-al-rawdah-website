"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PageShell } from "@/components/Shell";
import { AuthGuard } from "@/components/AuthGuard";
import { api } from "@/lib/api";
import { formatDate, formatINR } from "@/lib/format";
import { Order } from "@/types";

type Filter = "all" | "transit" | "delivered";
const isTransit = (s: string) => ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED"].includes(s);
const isDelivered = (s: string) => s === "DELIVERED";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => { api<{ orders: Order[] }>("/orders").then(r => setOrders(r.orders)).finally(() => setLoading(false)); }, []);
  const filtered = useMemo(() => orders.filter(o => filter === "all" ? true : filter === "transit" ? isTransit(o.status) : isDelivered(o.status)), [orders, filter]);
  const counts = { all: orders.length, transit: orders.filter(o => isTransit(o.status)).length, delivered: orders.filter(o => isDelivered(o.status)).length };

  return (
    <PageShell>
      <AuthGuard>
        <section className="px-margin md:px-6 lg:px-12 pt-4 md:pt-10 pb-2 md:max-w-7xl md:mx-auto">
          <div className="flex items-center gap-space-xs text-secondary mb-1"><span className="material-symbols-outlined text-[16px]">verified</span><span className="font-label-md text-label-md tracking-wider uppercase font-semibold text-secondary">Atelier Dispatch Log</span></div>
          <div className="md:flex md:items-end md:justify-between md:gap-6">
            <div><h1 className="font-headline-lg-mobile md:text-headline-lg text-headline-lg-mobile text-on-surface tracking-tight">My Orders &amp; Dispatches</h1><p className="font-body-md text-body-md text-on-surface-variant mt-1">Handcrafted extraits and signature flacons</p></div>
            <div className="hidden md:flex items-center gap-3 mt-4 md:mt-0">
              <div className="bg-surface-container-low px-4 py-2.5 rounded-lg"><span className="font-label-md text-label-md text-on-surface-variant uppercase block">Total Orders</span><span className="font-title-md text-title-md text-primary">{orders.length}</span></div>
              <div className="bg-surface-container-low px-4 py-2.5 rounded-lg"><span className="font-label-md text-label-md text-on-surface-variant uppercase block">In Transit</span><span className="font-title-md text-title-md text-secondary">{counts.transit}</span></div>
            </div>
          </div>
        </section>

        <section className="mt-4 px-margin md:px-6 lg:px-12 overflow-x-auto no-scrollbar md:max-w-7xl md:mx-auto">
          <div className="flex items-center gap-2 pb-2 min-w-max" id="orderFilterGroup">
            {(["all", "transit", "delivered"] as Filter[]).map(f => (
              <button key={f} onClick={() => setFilter(f)} className={`filter-chip h-8 md:h-9 px-4 rounded-full font-label-md text-label-md transition-all duration-200 flex items-center gap-1.5 active:scale-95 ${filter === f ? "bg-primary text-on-primary shadow-sm" : "bg-surface-container-high text-on-surface hover:bg-surface-container-highest"}`}>
                {f === "transit" && <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>}
                <span>{f === "all" ? "All Orders" : f === "transit" ? "In Transit" : "Delivered"}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${filter === f ? "opacity-70 bg-white/20" : "text-on-surface-variant bg-surface"}`}>{counts[f]}</span>
              </button>
            ))}
            <button className="filter-chip h-8 md:h-9 px-4 rounded-full bg-surface-container-high text-on-surface-variant opacity-60 font-label-md text-label-md flex items-center gap-1.5 cursor-not-allowed" disabled><span>Cancelled</span><span className="text-[10px] bg-surface px-1.5 py-0.5 rounded-full">0</span></button>
          </div>
        </section>

        <section className="mt-4 px-margin md:px-6 lg:px-12 flex flex-col gap-5 md:gap-6 pb-8 md:pb-16 md:max-w-7xl md:mx-auto" id="ordersContainer">
          {loading && <p className="font-body text-body-md text-on-surface-variant py-8 text-center">Loading orders...</p>}
          {!loading && filtered.map(order => (
            <article key={order.id} className="order-card bg-surface-container-lowest rounded-xl md:rounded-2xl p-4 md:p-6 shadow-[0_8px_24px_-4px_rgba(28,28,28,0.06)] relative overflow-hidden transition-all duration-300">
              <div className="flex items-start justify-between gap-2 pb-3 md:pb-4">
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap"><span className="font-title-md md:text-title-lg text-title-md font-semibold text-primary">#{order.trackingId || order.id.slice(-6).toUpperCase()}</span><span className="w-1 h-1 rounded-full bg-outline-variant"></span><span className="font-body-sm text-body-sm text-on-surface-variant">{formatDate(order.createdAt)}</span></div>
                  <span className="font-label-md text-label-md text-on-surface-variant mt-0.5">Payment: {order.paymentMethod} • {order.paymentStatus}</span>
                </div>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label-md text-[10px] uppercase font-semibold tracking-wider shrink-0 ${isDelivered(order.status) ? "bg-tertiary-fixed text-on-tertiary-fixed" : "bg-secondary-container text-on-secondary-container shadow-sm"}`}>
                  {isDelivered(order.status) ? <span className="material-symbols-outlined text-[13px] text-secondary">check_circle</span> : <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-ping"></span>}
                  {order.status.replace(/_/g, " ")}
                </span>
              </div>

              <div className="md:grid md:grid-cols-12 md:gap-6">
                <div className="md:col-span-8">
                  {isTransit(order.status) && (
                    <div className="my-2 md:mt-0 p-3 md:p-4 bg-surface-container-low rounded-lg">
                      <div className="flex items-center justify-between text-on-surface font-body-sm text-body-sm mb-1.5"><span className="flex items-center gap-1.5 font-medium text-secondary"><span className="material-symbols-outlined text-[16px]">local_shipping</span>Expected: {formatDate(order.estimatedDelivery)}</span><span className="text-[11px] text-on-surface-variant font-label-md uppercase tracking-wide">On Schedule</span></div>
                      <div className="w-full bg-surface-container-highest h-1.5 rounded-full overflow-hidden"><div className="bg-secondary h-full rounded-full w-2/3 transition-all duration-700"></div></div>
                    </div>
                  )}
                  <div className="mt-3 md:mt-2 flex flex-col gap-3">
                    {order.items.slice(0, 2).map(item => (
                      <div key={item.id} className="flex items-center gap-3">
                        <div className="relative w-16 h-20 md:w-20 md:h-24 rounded-lg overflow-hidden bg-surface-container flex-shrink-0">{/* eslint-disable-next-line @next/next/no-img-element */}<img className="w-full h-full object-cover" alt={item.productName} src={item.productImage} /><span className="absolute bottom-1 right-1 bg-primary/80 backdrop-blur-sm text-on-primary text-[9px] font-label-md px-1 rounded">{item.volume}ml</span></div>
                        <div className="flex-1 min-w-0"><span className="font-label-md text-[10px] uppercase tracking-wider text-secondary font-semibold">{item.concentration}</span><h4 className="font-headline-sm text-headline-sm text-on-surface truncate">{item.productName}</h4><span className="font-price-md text-price-md text-on-surface mt-1 block">Qty: {item.quantity}</span></div>
                      </div>
                    ))}
                    {order.items.length > 2 && <p className="font-body-sm text-body-sm text-on-surface-variant">+{order.items.length - 2} more item(s)</p>}
                  </div>
                </div>
                <div className="md:col-span-4 mt-4 md:mt-0 flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between bg-surface-container-low px-3 py-2.5 md:p-4 rounded-lg"><span className="font-body-sm text-body-sm text-on-surface-variant">Order Total<br className="hidden md:block"/><span className="md:text-[11px]"> ({order.items.length} items incl. taxes)</span></span><span className="font-price-lg text-price-lg text-primary">{formatINR(order.total)}</span></div>
                  <div className="grid grid-cols-2 md:grid-cols-1 gap-2">
                    <Link href={`/orders/${order.id}`} className="h-11 px-3 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg font-medium flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition-transform"><span className="material-symbols-outlined text-[18px]">near_me</span><span>Track Dispatch</span></Link>
                    <Link href={`/orders/${order.id}`} className="h-11 px-3 rounded-lg bg-surface-container-high text-on-surface font-label-lg text-label-lg font-medium hover:bg-surface-container-highest flex items-center justify-center gap-1 active:scale-[0.98] transition-transform"><span>View Details</span><span className="material-symbols-outlined text-[16px]">chevron_right</span></Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
          {!loading && filtered.length === 0 && <div className="py-12 text-center"><p className="font-body text-body-md text-on-surface-variant">No orders found.</p><Link href="/collection" className="inline-flex mt-4 h-11 px-5 items-center justify-center rounded-lg bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider">Explore Collection</Link></div>}
        </section>
      </AuthGuard>
    </PageShell>
  );
}
