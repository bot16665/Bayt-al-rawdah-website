"use client";
import Link from "next/link";
import { PageShell } from "@/components/Shell";
import { AuthGuard } from "@/components/AuthGuard";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/format";

export default function WishlistPage() {
  const { items, remove } = useWishlist();
  const { add } = useCart();

  const moveToBag = async (productId: string) => { await add(productId, 1); await remove(productId); };

  return (
    <PageShell>
      <AuthGuard>
        <div className="px-margin md:px-6 lg:px-12 pt-4 md:pt-10 pb-2 md:max-w-7xl md:mx-auto">
          <div className="flex items-baseline justify-between gap-space-xs md:mb-2">
            <div>
              <span className="hidden md:block font-label-md text-label-md uppercase tracking-[0.2em] text-secondary font-semibold mb-1">Patron Selection</span>
              <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface tracking-tight">Private Reserve</h1>
            </div>
            <span className="font-label text-label-md uppercase tracking-wider text-secondary px-2 py-0.5 md:px-3 md:py-1 rounded-full bg-surface-container-high">{items.length} Formulations</span>
          </div>
          <div className="mt-2 flex items-start gap-space-xs p-3 md:p-4 rounded-lg bg-surface-container-low shadow-sm md:max-w-3xl">
            <span className="material-symbols-outlined text-secondary text-[18px] mt-0.5" style={{fontVariationSettings:"'FILL' 1"}}>workspace_premium</span>
            <p className="font-body text-body-sm md:text-body-md text-on-surface-variant leading-relaxed">Flacons reserved under your profile. Maceration batches are strictly limited to artisanal seasonal distillations.</p>
          </div>
        </div>

        <div className="px-margin md:px-6 lg:px-12 flex flex-col md:grid md:grid-cols-2 xl:grid-cols-3 gap-space-md md:gap-6 mt-2 md:mt-6 pb-8 md:pb-16 md:max-w-7xl md:mx-auto" id="reserve-list">
          {items.map((item) => (
            <article key={item.id} className="relative flex flex-col p-3 md:p-4 rounded-xl md:rounded-2xl bg-surface-container-lowest shadow-md">
              <div className="flex gap-space-md">
                <div className="relative w-28 h-36 md:w-32 md:h-44 flex-shrink-0 rounded-lg overflow-hidden bg-surface-container">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="w-full h-full object-cover" alt={item.product.name} src={item.product.imageUrl} />
                  {item.product.discountPercent ? <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-primary/90 text-on-primary font-label text-[9px] uppercase tracking-widest backdrop-blur-sm">{item.product.discountPercent}% OFF</span> : null}
                </div>
                <div className="flex flex-col flex-1 min-w-0 justify-between py-0.5">
                  <div>
                    <div className="flex items-start justify-between gap-space-xs">
                      <span className="font-label text-label-md uppercase tracking-wider text-on-surface-variant">{item.product.concentration} • {item.product.volume}{item.product.unit}</span>
                      <button aria-label="Remove" onClick={() => remove(item.productId)} className="w-7 h-7 -mt-1 -mr-1 flex items-center justify-center text-on-surface-variant hover:text-error transition-colors rounded-full hover:bg-surface-container"><span className="material-symbols-outlined text-[18px]">delete</span></button>
                    </div>
                    <Link href={`/product/${item.product.slug}`}><h2 className="font-headline text-headline-sm md:text-headline-md text-on-surface mt-0.5 truncate">{item.product.name}</h2></Link>
                    <p className="font-body text-body-sm text-on-surface-variant line-clamp-2 mt-0.5">{item.product.notes}</p>
                  </div>
                  <div className="pt-2">
                    <div className="flex items-baseline gap-2">
                      <span className="font-body text-price-lg md:text-price-md text-on-surface font-semibold">{formatINR(item.product.price)}</span>
                      {item.product.compareAtPrice ? <span className="font-body text-body-sm text-outline line-through">{formatINR(item.product.compareAtPrice)}</span> : null}
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-2.5 flex items-center gap-2">
                <button onClick={() => moveToBag(item.productId)} className="w-full h-11 flex items-center justify-center gap-2 rounded-lg bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider shadow-sm active:scale-[0.98] transition-transform hover:bg-primary-container">
                  <span className="material-symbols-outlined text-[18px] text-secondary-fixed">shopping_bag</span>Move to Bag
                </button>
              </div>
            </article>
          ))}
          {items.length === 0 && (
            <div className="py-12 md:col-span-2 xl:col-span-3 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center text-secondary mb-3"><span className="material-symbols-outlined text-[32px]">favorite</span></div>
              <h3 className="font-headline text-headline-md text-on-surface mb-1">Your Reserve is Clear</h3>
              <p className="font-body text-body-md text-on-surface-variant max-w-xs mb-6">No artisanal batches are currently held. Explore our atelier creations.</p>
              <Link className="px-space-lg h-12 inline-flex items-center justify-center rounded-lg bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider" href="/collection">Browse Catalog</Link>
            </div>
          )}
        </div>
      </AuthGuard>
    </PageShell>
  );
}
