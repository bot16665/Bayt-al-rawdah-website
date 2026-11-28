"use client";
import Link from "next/link";
import { Product } from "@/types";
import { formatINR } from "@/lib/format";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export function ProductCard({ product }: { product: Product }) {
  const { add: addCart } = useCart();
  const { has, add, remove } = useWishlist();
  const { user } = useAuth();
  const router = useRouter();
  const wished = has(product.id);

  const onWish = async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) return router.push("/login");
    if (wished) await remove(product.id); else await add(product.id);
  };
  const onAdd = async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) return router.push("/login");
    await addCart(product.id, 1);
  };

  const conc =
    product.concentration === "EauFraiche" ? "Eau Fraîche"
    : product.concentration === "PureAttar" ? "Pure Attar"
    : product.concentration;

  return (
    <article className="flex flex-col bg-surface-container-lowest rounded-xl md:rounded-2xl p-2.5 md:p-4 shadow-sm hover:shadow-xl transition-all duration-300 relative group justify-between">
      {product.badge && <div className="absolute top-3 left-3 z-10 max-w-[calc(100%-3.5rem)]"><span className="block truncate px-2.5 py-1 rounded-full bg-surface-container-highest text-primary font-label text-[11px] md:font-label-md md:text-label-md font-bold tracking-wider uppercase shadow-sm">{product.badge}</span></div>}
      <button aria-label="Wishlist" onClick={onWish} className="absolute top-3 right-3 z-10 w-11 h-11 rounded-full bg-surface-container-lowest/90 backdrop-blur-sm flex items-center justify-center text-on-surface hover:text-secondary md:hover:text-error transition-all active:scale-90 shadow-sm">
        <span className="material-symbols-outlined text-[20px]" style={wished ? { fontVariationSettings: "'FILL' 1", color: "#A8423F" } as React.CSSProperties : undefined}>favorite</span>
      </button>

      <div>
        <Link href={`/product/${product.slug}`} className="relative w-full aspect-[3/4] rounded-lg md:rounded-xl overflow-hidden bg-surface-container-low mb-2.5 md:mb-4 block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="w-full h-full object-cover transition-transform duration-500 md:duration-700 group-hover:scale-105" alt={product.name} src={product.imageUrl} />
          {product.reviewCount > 0 && (
            <div className="absolute bottom-1.5 left-1.5 md:hidden px-1.5 py-0.5 rounded bg-surface/90 backdrop-blur-xs flex items-center gap-0.5">
              <span className="material-symbols-outlined text-secondary text-[13px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
              <span className="font-label text-[11px] font-bold text-primary">{product.rating.toFixed(1)}</span>
              <span className="font-label text-[11px] text-on-surface-variant">({product.reviewCount})</span>
            </div>
          )}
          <div className="hidden md:flex absolute bottom-3 inset-x-3 bg-surface/95 backdrop-blur-md px-3 py-2 rounded-lg shadow-sm items-center justify-between text-on-surface">
            <span className="font-label-md text-[11px] tracking-wide uppercase text-secondary font-medium">Notes</span>
            <span className="font-body-sm text-[11px] text-on-surface-variant truncate ml-2">{product.notes || product.shortDescription}</span>
          </div>
        </Link>

        <div className="md:space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md md:font-label-md md:text-label-md text-secondary font-semibold uppercase tracking-wider block">{conc}</span>
            <span className="hidden md:inline font-label-md text-[10px] text-secondary font-semibold">{product.volume}{product.unit}</span>
          </div>
          <Link href={`/product/${product.slug}`} className="min-h-[44px] flex items-center md:min-h-0"><h3 className="font-headline text-headline-sm md:font-headline-sm md:text-headline-sm text-primary font-normal md:group-hover:text-secondary md:transition-colors leading-snug">{product.name}</h3></Link>
          <p className="font-body text-[12px] md:text-body-sm text-on-surface-variant line-clamp-1 md:line-clamp-2 mt-1">{product.shortDescription || product.notes}</p>
        </div>
      </div>

      <div className="mt-2 md:mt-4 md:pt-5 md:border-t md:border-surface-container-high space-y-1.5 md:space-y-0">
        <div className="flex items-baseline justify-between pt-1 md:pt-0 md:mb-2">
          <div className="flex items-baseline gap-1.5 md:gap-2">
            <span className="font-body text-price-md md:font-price-lg md:text-price-lg text-primary font-bold">{formatINR(product.price)}</span>
            {product.compareAtPrice ? <span className="font-body text-[11px] md:text-body-sm md:text-body-sm text-on-surface-variant line-through">{formatINR(product.compareAtPrice)}</span> : null}
          </div>
          {product.discountPercent ? <span className="font-label text-[11px] md:text-label-md font-bold bg-secondary/15 md:bg-transparent text-secondary px-1 md:px-0 rounded uppercase">{product.discountPercent}% OFF</span> : null}
        </div>
        <button onClick={onAdd} className="w-full h-11 mt-1.5 md:mt-0 px-3 md:px-4 rounded-lg bg-primary hover:bg-primary-container md:hover:bg-surface-container-highest md:hover:text-on-surface text-on-primary font-label text-label-md md:font-label-lg md:text-label-lg uppercase tracking-wider font-semibold flex items-center justify-center gap-1.5 shadow-sm active:scale-98 transition-all">
          <span className="material-symbols-outlined text-[16px] md:text-base">shopping_bag</span><span>Add to Cart</span>
        </button>
      </div>
    </article>
  );
}
