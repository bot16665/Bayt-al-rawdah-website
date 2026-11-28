"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { PageShell } from "@/components/Shell";
import { catalogApi } from "@/lib/catalog";
import { formatINR } from "@/lib/format";
import { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const { add: addCart } = useCart();
  const { has, add, remove } = useWishlist();
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => { if (!params?.slug) return; catalogApi.product(params.slug).then(r=>setProduct(r.product)).finally(()=>setLoading(false)); }, [params?.slug]);

  if (loading) return <PageShell><div className="px-margin py-20 text-center font-body text-body-md text-on-surface-variant">Loading...</div></PageShell>;
  if (!product) return <PageShell><div className="px-margin py-20 text-center font-body text-body-md text-on-surface-variant">Product not found.</div></PageShell>;

  const wished = has(product.id);
  const onWish = async () => { if (!user) return router.push("/login"); if (wished) await remove(product.id); else await add(product.id); };
  const onAdd = async () => { if (!user) return router.push("/login"); await addCart(product.id, qty); };
  const onBuy = async () => { await onAdd(); router.push("/checkout"); };

  return (
    <PageShell>
      <div className="px-margin md:px-6 lg:px-12 pt-2 md:pt-4 pb-32 md:pb-16 max-w-7xl md:mx-auto w-full">
        <nav className="flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant mb-4 md:mb-8"><Link href="/" className="min-h-[44px] min-w-[44px] flex items-center justify-center">Home</Link><span>/</span><Link href="/collection" className="min-h-[44px] flex items-center">Collection</Link><span>/</span><span className="text-primary font-medium truncate">{product.name}</span></nav>

        <div className="md:grid md:grid-cols-12 md:gap-10 lg:gap-16">
          <div className="md:col-span-7">
            <div className="relative w-full aspect-[3/4] md:aspect-[4/5] rounded-xl md:rounded-2xl overflow-hidden bg-surface-container-low mb-4 md:mb-0 shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
              {product.badge && <span className="absolute top-4 left-4 px-2.5 py-1 rounded-full bg-surface-container-highest text-primary font-label text-[11px] md:font-label-md md:text-label-md font-bold tracking-wider uppercase shadow-sm">{product.badge}</span>}
              <button onClick={onWish} aria-label="Add to wishlist" className="md:hidden absolute top-4 right-4 w-11 h-11 rounded-full bg-surface/90 backdrop-blur-md flex items-center justify-center text-primary shadow-sm"><span className="material-symbols-outlined text-[22px]" style={wished ? {fontVariationSettings:"'FILL' 1", color:"#A8423F"} as React.CSSProperties : undefined}>favorite</span></button>
            </div>
          </div>

          <div className="md:col-span-5 flex flex-col gap-5 md:gap-6">
            <div>
              <span className="font-label-md text-label-md uppercase tracking-[0.2em] text-secondary font-semibold block mb-1.5">{product.concentration === "EauFraiche" ? "Eau Fraîche" : product.concentration} · {product.scentFamily}</span>
              <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-primary mt-1 md:mt-0 tracking-tight">{product.name}</h1>
              <p className="font-body text-body-md md:text-body-lg text-on-surface-variant mt-2 md:mt-3 leading-relaxed">{product.description || product.shortDescription}</p>
              {product.reviewCount > 0 && <div className="flex items-center gap-2 mt-3 md:mt-4"><span className="material-symbols-outlined text-secondary text-[18px]" style={{fontVariationSettings:"'FILL' 1"}}>star</span><span className="font-body text-body-sm md:text-body-md text-primary font-semibold">{product.rating.toFixed(1)}</span><span className="font-body text-body-sm md:text-body-md text-on-surface-variant">({product.reviewCount} reviews)</span></div>}
            </div>

            <div className="p-5 bg-surface-container-low rounded-xl flex flex-col gap-2">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="font-price-lg text-2xl lg:text-3xl text-primary font-bold tracking-tight">{formatINR(product.price)}</span>
                {product.compareAtPrice && <span className="font-body-md text-on-surface-variant line-through">{formatINR(product.compareAtPrice)}</span>}
                {product.discountPercent && <span className="px-2 py-0.5 bg-secondary-fixed text-on-secondary-fixed font-label-md text-label-md rounded font-bold uppercase tracking-wider">{product.discountPercent}% Off</span>}
              </div>
              <div className="flex items-center justify-between text-body-sm text-on-surface-variant"><span>Inclusive of all taxes</span><span className="font-medium text-secondary">In Stock</span></div>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-lowest shadow-sm">
              <div className="flex items-center justify-between mb-2"><span className="font-label-lg text-label-lg uppercase tracking-wider text-primary font-semibold">Volume</span><span className="font-body text-body-sm text-on-surface-variant">{product.volume} {product.unit}</span></div>
              <div className="px-3.5 py-2.5 rounded-lg bg-primary text-on-primary inline-flex font-label-md text-label-md font-semibold">{product.volume} {product.unit}</div>
            </div>

            <div className="p-4 md:p-5 rounded-xl bg-surface-container-lowest shadow-sm">
              <span className="font-label-md text-label-md text-secondary uppercase tracking-wider font-semibold">Fragrance Notes</span>
              <p className="font-body text-body-md text-primary mt-2 leading-relaxed">{product.notes}</p>
            </div>

            <div className="space-y-3 pt-1">
              <div className="flex gap-3">
                <div className="flex items-center bg-surface-container-lowest md:bg-surface-container rounded-lg shadow-sm md:shadow-none px-1 md:px-2 py-1 md:h-12 shrink-0">
                  <button aria-label="Decrease quantity" onClick={()=>setQty(q=>Math.max(1,q-1))} className="w-11 h-11 flex items-center justify-center text-on-surface hover:text-secondary transition-colors"><span className="material-symbols-outlined text-[20px]">remove</span></button>
                  <span className="w-8 text-center font-body text-price-md text-primary font-semibold">{qty}</span>
                  <button aria-label="Increase quantity" onClick={()=>setQty(q=>q+1)} className="w-11 h-11 flex items-center justify-center text-on-surface hover:text-secondary transition-colors"><span className="material-symbols-outlined text-[20px]">add</span></button>
                </div>
                <button onClick={onAdd} className="flex-1 h-12 bg-primary text-on-primary hover:bg-surface-container-highest hover:text-primary transition-all rounded-lg font-label text-label-lg tracking-wider uppercase font-semibold flex items-center justify-center gap-2.5 shadow-sm"><span className="material-symbols-outlined text-[18px] text-secondary-fixed">shopping_bag</span><span>Add to Cart</span></button>
                <button onClick={onWish} className="hidden md:flex w-12 h-12 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors items-center justify-center text-on-surface-variant hover:text-error shrink-0"><span className="material-symbols-outlined text-xl" style={wished ? {fontVariationSettings:"'FILL' 1", color:"#A8423F"} as React.CSSProperties : undefined}>favorite</span></button>
              </div>
              <button onClick={onBuy} className="w-full h-12 bg-secondary text-on-secondary rounded-lg font-label text-label-lg tracking-wider uppercase font-semibold flex items-center justify-center gap-2 shadow-sm hover:bg-secondary-fixed hover:text-on-secondary-fixed transition-all"><span className="material-symbols-outlined text-[18px]">bolt</span>Buy Now</button>
            </div>

            <div className="hidden md:grid grid-cols-2 gap-3 pt-2 text-on-surface-variant">
              {[["inventory_2", `${product.volume} ${product.unit} flacon`], ["spa", `Notes: ${product.notes.split(",").slice(0, 3).join(", ")}`], ["person", `${product.gender} fragrance`], ["local_shipping", "Pan-India delivery"]].map(([ic, tx]) => <div key={tx} className="flex items-center gap-2"><span className="material-symbols-outlined text-secondary text-base">{ic}</span><span className="font-body-sm text-[12px]">{tx}</span></div>)}
            </div>
          </div>
        </div>

        {/* Mobile sticky purchase bar, sits above the bottom navigation */}
        <div className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 md:hidden bg-surface/95 backdrop-blur-md border-t border-surface-container-high px-margin py-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.05)]">
          <div className="flex items-center gap-3">
            <div className="min-w-0">
              <span className="font-label text-label-md text-on-surface-variant uppercase tracking-wider block leading-none">Total price</span>
              <span className="font-price-lg text-price-lg text-primary font-bold">{formatINR(product.price)}</span>
            </div>
            <button onClick={onAdd} className="flex-1 h-11 rounded-lg bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-transform">
              <span className="material-symbols-outlined text-[18px] text-secondary-fixed">shopping_bag</span>Add to Cart
            </button>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
