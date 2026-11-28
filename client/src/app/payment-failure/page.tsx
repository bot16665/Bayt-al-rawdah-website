"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageShell } from "@/components/Shell";

const titles: Record<string, string> = {
  closed: "Payment was cancelled",
  payment_failed: "Payment could not be completed",
  verification_failed: "We could not verify your payment",
};

export default function PaymentFailurePage() {
  const [reason, setReason] = useState("payment_failed");
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setReason(params.get("reason") || "payment_failed");
    setMessage(params.get("message") || "");
    setOrderId(params.get("orderId") || "");
  }, []);

  return (
    <PageShell>
      <div className="flex justify-center px-margin py-space-xl md:py-20">
        <div className="w-full max-w-xl bg-surface-container-lowest rounded-xl shadow-md p-space-md md:p-space-lg text-center">
          <span className="material-symbols-outlined text-[56px] text-error" style={{ fontVariationSettings: "'FILL' 1" }}>error</span>
          <p className="font-label-md text-label-md uppercase tracking-[0.2em] text-secondary font-semibold mt-4">Payment update</p>
          <h1 className="font-headline text-headline-sm text-primary mt-2">{titles[reason] || titles.payment_failed}</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-3 leading-relaxed">
            {message || (reason === "closed"
              ? "You closed the checkout window before completing the payment. No amount was charged."
              : "Your bank or payment provider declined this transaction. No order was created.")}
          </p>

          {orderId && (
            <p className="font-label-md text-label-md text-on-surface-variant mt-5">
              Razorpay order reference: <span className="text-on-surface break-all">{orderId}</span>
            </p>
          )}

          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/checkout" className="h-12 inline-flex items-center justify-center rounded-lg bg-primary px-6 font-label text-label-md uppercase tracking-wider text-on-primary">
              Return to checkout
            </Link>
            <Link href="/collection" className="h-12 inline-flex items-center justify-center rounded-lg bg-surface-container-high px-6 font-label text-label-md uppercase tracking-wider text-on-surface">
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
