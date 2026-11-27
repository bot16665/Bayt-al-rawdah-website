"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/Shell";
import { AuthGuard } from "@/components/AuthGuard";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/format";
import { PRIVILEGE_CODE, computePricing, readPrivilegeApplied, writePrivilegeApplied } from "@/lib/pricing";

export default function CartPage() {
  const { cart, update, remove } = useCart();
  const [coupon, setCoupon] = useState(PRIVILEGE_CODE);
  const [applied, setApplied] = useState(true);
  const [couponError, setCouponError] = useState("");

  useEffect(() => { setApplied(readPrivilegeApplied()); }, []);

  const items = useMemo(() => cart?.items || [], [cart?.items]);
  const subtotal = useMemo(() => items.reduce((s, i) => s + i.product.price * i.quantity, 0), [items]);
  const { discount, shipping, total } = useMemo(() => computePricing(subtotal, applied), [subtotal, applied]);

  const applyCoupon = () => {
    const next = coupon.trim().toUpperCase() === PRIVILEGE_CODE;
    setApplied(next);
    writePrivilegeApplied(next);
    setCouponError(next ? "" : "That privilege code is not recognised.");
  };

  return (
    <PageShell>
      <AuthGuard>
        <div className="flex flex-col w-full px-margin md:px-6 lg:px-12 pt-5 md:pt-10 pb-8 md:pb-16 gap-space-lg md:max-w-7xl md:mx-auto">
          <section className="bg-surface-container-low rounded-xl p-space-md md:p-space-lg shadow-sm flex flex-col gap-space-sm">
            <div className="flex items-center justify-between gap-space-sm">
              <div className="flex items-center gap-space-sm min-w-0">
                <span className="material-symbols-outlined text-[20px] text-secondary shrink-0" style={{fontVariationSettings:"'FILL' 1"}}>local_shipping</span>
                <p className="font-body text-body-sm md:text-body-md text-on-surface font-medium truncate">{subtotal >= 999 ? <>You&apos;ve unlocked <span className="text-secondary font-semibold">Free Express Shipping!</span></> : <>Add {formatINR(999-subtotal)} more for free shipping</>}</p>
              </div>
              <span className="font-label text-label-md uppercase px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed shrink-0">{subtotal >= 999 ? "Unlocked" : "In Progress"}</span>
            </div>
            <div className="w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden"><div className="h-full bg-secondary rounded-full" style={{width:`${Math.min(100, (subtotal/999)*100)}%`}} /></div>
          </section>

          <div className="flex items-baseline justify-between"><h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface tracking-tight">Your Fragrance Bag</h1><span className="font-label text-label-md uppercase text-on-surface-variant">{items.length} Items</span></div>

          <div className="md:grid md:grid-cols-12 md:gap-8 lg:gap-10 md:items-start">
            <div className="md:col-span-8 flex flex-col gap-space-md">
              <section className="flex flex-col gap-space-md">
                {items.map(item => (
                  <article key={item.id} className="bg-surface-container-lowest rounded-xl p-space-md md:p-space-lg shadow-sm flex gap-space-md md:gap-space-lg items-stretch">
                    <div className="w-24 md:w-32 aspect-[3/4] rounded-lg overflow-hidden bg-surface-container-low shrink-0">{/* eslint-disable-next-line @next/next/no-img-element */}<img alt={item.product.name} className="w-full h-full object-cover" src={item.product.imageUrl} /></div>
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div className="flex justify-between items-start gap-space-xs">
                        <div className="min-w-0"><span className="font-label text-label-md uppercase text-on-surface-variant block">{item.product.concentration}</span><h2 className="font-headline text-headline-sm md:text-headline-md text-on-surface truncate">{item.product.name}</h2></div>
                        <button aria-label="Remove" onClick={()=>remove(item.id)} className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-error hover:bg-error-container/40 transition-colors shrink-0"><span className="material-symbols-outlined text-[18px]">close</span></button>
                      </div>
                      <div className="flex items-center gap-space-sm my-1"><span className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface">{item.product.volume} ml</span><span className="font-body text-body-sm text-on-surface-variant truncate">{item.product.notes}</span></div>
                      <div className="flex items-center justify-between gap-space-sm pt-1">
                        <div className="flex items-baseline gap-space-xs"><span className="font-body text-price-md md:text-price-lg text-on-surface font-semibold">{formatINR(item.product.price * item.quantity)}</span></div>
                        <div className="flex items-center bg-surface-container rounded-lg p-0.5">
                          <button onClick={()=>update(item.id, Math.max(1, item.quantity-1))} className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center rounded-md text-on-surface hover:bg-surface-container-highest"><span className="material-symbols-outlined text-[16px]">remove</span></button>
                          <span className="font-label text-label-lg text-on-surface w-7 md:w-8 text-center">{item.quantity}</span>
                          <button onClick={()=>update(item.id, item.quantity+1)} className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center rounded-md text-on-surface hover:bg-surface-container-highest"><span className="material-symbols-outlined text-[16px]">add</span></button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
                {items.length === 0 && <div className="bg-surface-container-lowest rounded-xl p-space-xl shadow-sm text-center"><p className="font-body text-body-md text-on-surface-variant">Your fragrance bag is empty.</p><Link href="/collection" className="inline-flex mt-4 h-11 px-6 items-center justify-center rounded-lg bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider">Discover Extraits</Link></div>}
              </section>

              <section className="hidden md:block bg-surface-container-high rounded-xl p-space-lg">
                <div className="flex items-start gap-space-md"><div className="w-12 h-12 rounded-full bg-surface-container-lowest flex-shrink-0 flex items-center justify-center text-secondary shadow-sm"><span className="material-symbols-outlined text-[24px]">verified_user</span></div><div><h4 className="font-headline-sm text-headline-sm text-primary">The Sacred Seal Privilege: Risk-Free Discovery</h4><p className="font-body-md text-body-md text-on-surface-variant max-w-xl mt-1">Each flacon arrives with a complimentary 2ml test vial. Unbox and sample the vial first. If the sillage does not completely captivate you, return the unopened, wax-sealed full bottle within 7 days for a full refund.</p></div></div>
              </section>
            </div>

            <div className="md:col-span-4 flex flex-col gap-space-md md:sticky md:top-32 mt-space-lg md:mt-0">
              <section className="bg-surface-container-lowest rounded-xl p-space-md md:p-space-lg shadow-sm flex flex-col gap-space-sm">
                <div className="flex items-center justify-between"><span className="font-label text-label-md uppercase text-on-surface-variant">Atelier Privilege</span></div>
                <div className="flex gap-space-sm">
                  <input value={coupon} onChange={(e)=>setCoupon(e.target.value.toUpperCase())} className="flex-1 h-12 px-space-md rounded-lg bg-surface-container-low text-on-surface font-body text-body-md placeholder:text-on-surface-variant focus:outline-none uppercase" placeholder="Enter promo code" />
                  <button onClick={applyCoupon} className="h-12 px-space-lg rounded-lg bg-surface-container-high text-on-surface font-label text-label-lg uppercase hover:bg-surface-container-highest shrink-0" type="button">{applied ? "Applied" : "Apply"}</button>
                </div>
                {couponError && <p className="font-body text-body-sm text-error">{couponError}</p>}
                {applied && <p className="font-body text-body-sm text-secondary flex items-center gap-1"><span className="material-symbols-outlined text-[15px]" style={{fontVariationSettings:"'FILL' 1"}}>check_circle</span><span>Code <strong>{PRIVILEGE_CODE}</strong> applied — 10% atelier privilege saved.</span></p>}
              </section>

              <section className="bg-surface-container-lowest rounded-xl p-space-md md:p-space-lg shadow-sm md:shadow-md flex flex-col gap-space-sm">
                <h2 className="font-headline text-headline-sm text-on-surface mb-1">Order Summary</h2>
                <div className="flex justify-between items-center font-body text-body-md text-on-surface-variant"><span>Subtotal</span><span className="text-on-surface font-medium">{formatINR(subtotal)}</span></div>
                <div className="flex justify-between items-center font-body text-body-md text-on-surface-variant"><span>Atelier Discount (10%)</span><span className="text-secondary font-medium">-{formatINR(discount)}</span></div>
                <div className="flex justify-between items-center font-body text-body-md text-on-surface-variant"><span>Express Shipping</span><span className="text-secondary font-medium">{shipping===0?"Free":formatINR(shipping)}</span></div>
                <div className="h-px bg-surface-container-high my-1"></div>
                <div className="flex justify-between items-baseline"><span className="font-body text-title-md text-on-surface">Total</span><span className="font-body text-price-lg text-on-surface font-bold">{formatINR(total)}</span></div>
                <p className="font-body-sm text-[11px] text-on-surface-variant text-right -mt-1">Inclusive of all domestic duties and taxes</p>
                <Link href={items.length?"/checkout":"#"} className={`mt-space-sm w-full h-12 rounded-lg bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider flex items-center justify-center gap-space-sm shadow-md ${items.length?"":"opacity-50 pointer-events-none"}`}><span>Proceed to Checkout</span><span className="material-symbols-outlined text-[18px]">arrow_forward</span></Link>
                <p className="font-body-sm text-[11px] text-on-surface-variant text-center">Secure checkout • PCI-DSS compliant</p>
              </section>
            </div>
          </div>
        </div>
      </AuthGuard>
    </PageShell>
  );
}
