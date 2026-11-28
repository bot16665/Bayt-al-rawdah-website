"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageShell } from "@/components/Shell";
import { AuthGuard } from "@/components/AuthGuard";
import { api } from "@/lib/api";
import { formatINR } from "@/lib/format";
import { Order } from "@/types";

export default function PaymentSuccessPage() {
  const [paymentId, setPaymentId] = useState("");
  const [orderId, setOrderId] = useState("");
  const [paidAmount, setPaidAmount] = useState<number | null>(null);
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("orderId") || "";
    const amount = Number(params.get("amount"));
    setPaymentId(params.get("paymentId") || "");
    setOrderId(id);
    setPaidAmount(Number.isFinite(amount) && amount > 0 ? amount / 100 : null);
    if (id) api<{ order: Order }>(`/orders/${id}`).then((r) => setOrder(r.order)).catch(() => {});
  }, []);

  const amount = paidAmount ?? order?.total ?? 0;

  return (
    <PageShell>
      <AuthGuard>
        <div className="flex justify-center px-margin py-space-xl md:py-20">
          <div className="w-full max-w-xl bg-surface-container-lowest rounded-xl shadow-md p-space-md md:p-space-lg text-center">
            <span className="material-symbols-outlined text-[56px] text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            <p className="font-label-md text-label-md uppercase tracking-[0.2em] text-secondary font-semibold mt-4">Payment captured</p>
            <h1 className="font-headline text-headline-sm text-primary mt-2">Your order is confirmed.</h1>
            <p className="font-body text-body-md text-on-surface-variant mt-3 leading-relaxed">
              Thank you. We have received your payment and your perfume order is being prepared.
            </p>

            <div className="mt-6 rounded-lg bg-surface-container-low p-space-md text-left">
              <div className="flex justify-between gap-4 font-body-sm text-body-sm text-on-surface-variant"><span>Amount paid</span><span className="font-medium text-on-surface">{formatINR(amount)}</span></div>
              {paymentId && <div className="flex justify-between gap-4 font-body-sm text-body-sm text-on-surface-variant mt-2"><span>Payment ID</span><span className="font-medium text-on-surface break-all text-right">{paymentId}</span></div>}
              {order?.trackingId && <div className="flex justify-between gap-4 font-body-sm text-body-sm text-on-surface-variant mt-2"><span>Tracking ID</span><span className="font-medium text-on-surface">{order.trackingId}</span></div>}
            </div>

            <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
              {orderId && (
                <Link href={`/orders/${orderId}`} className="h-12 inline-flex items-center justify-center rounded-lg bg-primary px-6 font-label text-label-md uppercase tracking-wider text-on-primary">
                  View order
                </Link>
              )}
              <Link href="/collection" className="h-12 inline-flex items-center justify-center rounded-lg bg-surface-container-high px-6 font-label text-label-md uppercase tracking-wider text-on-surface">
                Continue shopping
              </Link>
            </div>
          </div>
        </div>
      </AuthGuard>
    </PageShell>
  );
}
