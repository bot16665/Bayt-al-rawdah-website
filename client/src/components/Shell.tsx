"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import { SearchDialog } from "@/components/SearchDialog";

const desktopNav = [
  { href: "/", label: "Home", key: "home" },
  { href: "/collection", label: "All Perfumes", key: "collections" },
  { href: "/product/flora-royale", label: "Flora royale", key: "flora-royale" },
  { href: "/product/rose-majesty", label: "rose majesty", key: "rose-majesty" },
  { href: "/product/ameer-al-oud", label: "Ameer al oud", key: "ameer-al-oud" },
];

const mobileMenu = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/collection", label: "All Perfumes", icon: "grid_view" },
  { href: "/wishlist", label: "Wishlist", icon: "favorite" },
  { href: "/cart", label: "Cart", icon: "shopping_bag" },
  { href: "/orders", label: "My Orders", icon: "local_shipping" },
  { href: "/addresses", label: "Saved Addresses", icon: "location_on" },
];

export function TopBar() {
  const { cart } = useCart();
  const { items } = useWishlist();
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  useEffect(() => { setMenuOpen(false); setSearchOpen(false); }, [pathname]);
  const cartCount = cart?.items?.reduce((s, i) => s + i.quantity, 0) || 0;
  const cartTotal = cart?.items?.reduce((s, i) => s + i.product.price * i.quantity, 0) || 0;
  const isActive = (key: string) => {
    if (key === "home") return pathname === "/";
    if (key === "collections") return pathname.startsWith("/collection");
    return pathname === `/product/${key}`;
  };

  return (
    <>
      <header className="fixed top-0 w-full z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      {/* Mobile header: menu + search | logo | wishlist + cart */}
      <div className="md:hidden h-16 px-margin grid grid-cols-[auto_1fr_auto] items-center gap-2">
        <div className="flex items-center -ml-2">
          <button aria-label="Open Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)} className="w-11 h-11 flex items-center justify-center text-on-surface hover:text-secondary transition-colors"><span className="material-symbols-outlined text-[22px]">menu</span></button>
          <button type="button" aria-label="Search perfumes" onClick={() => setSearchOpen(true)} className="w-11 h-11 flex items-center justify-center text-on-surface hover:text-secondary transition-colors"><span className="material-symbols-outlined text-[20px]">search</span></button>
        </div>
        <Link href="/" aria-label="Bayt Al Rawdah home" className="h-11 flex items-center justify-self-center gap-1.5 min-w-0 max-w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/products/logo.jpeg" alt="Bayt al Rawdah logo" className="h-6 w-6 rounded-full object-cover mix-blend-multiply shrink-0" />
          <span className="font-headline text-[11px] font-semibold tracking-[0.06em] text-primary whitespace-nowrap">BAYT AL RAWDAH</span>
        </Link>
        <div className="flex items-center -mr-2">
          <Link href="/wishlist" aria-label="Wishlist" className="relative w-11 h-11 flex items-center justify-center text-on-surface hover:text-secondary transition-colors">
            <span className="material-symbols-outlined text-[20px]">favorite</span>
            {items.length > 0 && <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-primary text-on-primary font-label text-[10px] leading-none rounded-full flex items-center justify-center">{items.length}</span>}
          </Link>
          <Link href="/cart" aria-label="Shopping Bag" className="relative w-11 h-11 flex items-center justify-center text-on-surface hover:text-secondary transition-colors">
            <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
            {cartCount > 0 && <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-secondary text-on-secondary font-label text-[10px] leading-none rounded-full flex items-center justify-center">{cartCount}</span>}
          </Link>
        </div>
      </div>

      {/* Desktop header (no promo bar) */}
      <div className="hidden md:flex h-28 max-w-7xl mx-auto px-6 lg:px-12 flex-col justify-center">
        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-6">
            <button className="flex items-center gap-1.5 font-label-md text-label-md text-on-surface-variant hover:text-on-surface transition-colors" type="button"><span className="material-symbols-outlined text-base">language</span><span>₹ INR</span><span className="material-symbols-outlined text-xs">expand_more</span></button>
            <button type="button" onClick={() => setSearchOpen(true)} className="flex items-center gap-2 text-on-surface-variant hover:text-on-surface transition-colors"><span className="material-symbols-outlined text-lg">search</span><span className="font-label-md text-label-md tracking-wider uppercase">Search Perfumes</span></button>
          </div>
          <div className="text-center">
            <Link href="/" className="flex items-center justify-center gap-3 group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/products/logo.jpeg" alt="Bayt al Rawdah logo" className="h-10 w-10 object-contain mix-blend-multiply" />
              <span className="text-left">
                <span className="font-headline-lg text-headline-lg tracking-tight uppercase text-primary block leading-none">BAYT AL RAWDAH</span>
                <span className="font-label-md text-label-md tracking-[0.25em] text-secondary uppercase block mt-1">Signature Perfumes</span>
              </span>
            </Link>
          </div>
          <div className="flex items-center gap-6 justify-end">
            <Link href="/wishlist" className="relative text-on-surface-variant hover:text-on-surface transition-colors flex items-center"><span className="material-symbols-outlined text-xl">favorite</span>{items.length > 0 && <span className="absolute -top-1.5 -right-2 bg-secondary text-on-secondary font-label-md text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">{items.length}</span>}</Link>
            <Link href="/cart" className="relative text-on-surface-variant hover:text-on-surface transition-colors flex items-center gap-2.5">
              <div className="relative"><span className="material-symbols-outlined text-xl">shopping_bag</span>{cartCount > 0 && <span className="absolute -top-1.5 -right-2 bg-primary text-on-primary font-label-md text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">{cartCount}</span>}</div>
              <div className="hidden xl:flex flex-col text-left"><span className="font-label-md text-[10px] uppercase text-on-surface-variant leading-none">Bag</span><span className="font-price-md text-body-sm text-primary font-semibold leading-tight">₹{cartTotal.toLocaleString("en-IN")}</span></div>
            </Link>
            <Link href={user ? "/account" : "/login"} className="flex items-center gap-3 pl-4 border-l border-surface-variant">
              <div className="text-right hidden lg:block"><span className="block font-label-md text-label-md uppercase text-on-surface-variant leading-none">{user ? "My Account" : "Account"}</span><span className="block font-body-sm text-body-sm font-semibold text-primary leading-tight mt-0.5">{user ? `${user.firstName} ${user.lastName?.[0] || ""}.` : "Sign in"}</span></div>
              <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant shadow-sm ring-1 ring-secondary/20"><span className="material-symbols-outlined text-[18px]">person</span></div>
            </Link>
          </div>
        </div>
        <nav className="flex items-center justify-center gap-10 pt-1 pb-2 border-t border-surface-container-high">
          {desktopNav.map((n) => {
            const active = isActive(n.key);
            return <Link key={n.key + n.label} href={n.href} className={active ? "tracking-wider uppercase py-1 transition-colors text-primary border-b-2 border-secondary font-semibold font-label-lg text-label-lg" : "font-label-lg text-label-lg tracking-wider uppercase text-on-surface-variant hover:text-on-surface py-1 transition-colors"}>{n.label}</Link>;
          })}
        </nav>
      </div>
      </header>

      {/* Mobile navigation drawer (outside header so fixed positioning uses the viewport) */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 top-16 z-40 bg-primary/30 backdrop-blur-sm" onClick={() => setMenuOpen(false)} role="presentation">
          <div className="h-full w-[86%] max-w-sm bg-surface shadow-2xl flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 h-16 border-b border-surface-container-high shrink-0">
              <div>
                <span className="font-headline-sm text-headline-sm text-primary tracking-wider uppercase block leading-none">Menu</span>
                <span className="font-label text-label-md text-secondary uppercase tracking-[0.16em]">Explore the collection</span>
              </div>
              <button aria-label="Close Menu" onClick={() => setMenuOpen(false)} className="w-11 h-11 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"><span className="material-symbols-outlined">close</span></button>
            </div>
            <nav className="flex flex-col p-3 overflow-y-auto">
              {mobileMenu.map(item => (
                <Link key={item.label} href={item.href} onClick={() => setMenuOpen(false)} className="flex items-center gap-3 min-h-[48px] px-3 py-2.5 rounded-lg font-body-md text-body-md text-on-surface hover:bg-surface-container-low active:bg-surface-container transition-colors">
                  <span className="material-symbols-outlined text-[20px] text-secondary">{item.icon}</span>{item.label}
                </Link>
              ))}
              <div className="h-px bg-surface-container-high my-2" />
              {user ? (
                <>
                  <Link href="/account" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 min-h-[48px] px-3 py-2.5 rounded-lg font-body-md text-body-md text-on-surface hover:bg-surface-container-low transition-colors">
                    <span className="material-symbols-outlined text-[20px] text-secondary">person</span>My Account
                  </Link>
                  <button onClick={async () => { setMenuOpen(false); await logout(); }} className="flex items-center gap-3 min-h-[48px] px-3 py-2.5 rounded-lg font-body-md text-body-md text-error hover:bg-error-container/30 transition-colors text-left" type="button">
                    <span className="material-symbols-outlined text-[20px]">logout</span>Sign Out
                  </button>
                </>
              ) : (
                <Link href="/login" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 min-h-[48px] px-3 py-2.5 rounded-lg font-body-md text-body-md text-on-surface hover:bg-surface-container-low transition-colors">
                  <span className="material-symbols-outlined text-[20px] text-secondary">login</span>Sign In / Create Account
                </Link>
              )}
            </nav>
          </div>
        </div>
      )}

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const { items } = useWishlist();
  const nav = [
    { href: "/", icon: "home", label: "Home", key: "home" },
    { href: "/collection", icon: "grid_view", label: "Perfumes", key: "collections" },
    { href: "/cart", icon: "shopping_bag", label: "Cart", key: "cart" },
    { href: "/wishlist", icon: "favorite", label: "Wishlist", key: "wishlist", badge: items.length },
    { href: "/account", icon: "person", label: "Account", key: "account" },
  ];
  const active = (href: string, key: string) => {
    if (key === "home") return pathname === "/";
    if (key === "wishlist") return pathname.startsWith("/wishlist");
    if (key === "account") return pathname.startsWith("/account") || pathname.startsWith("/orders") || pathname.startsWith("/addresses");
    if (key === "collections") return pathname.startsWith("/collection") || pathname.startsWith("/product");
    return false;
  };
  return (
    <nav className="md:hidden fixed bottom-0 w-full z-50 pb-safe bg-surface/90 backdrop-blur-xl shadow-[0_-4px_20px_rgba(28,28,28,0.05)]">
      <div className="flex justify-around items-center h-[68px] px-space-xs">
        {nav.map((n) => {
          const a = active(n.href, n.key);
          return (
            <Link key={n.key} href={n.href} className={`flex flex-col items-center justify-center min-w-[60px] h-14 transition-all gap-1 ${a ? "text-primary font-semibold relative after:content-[''] after:absolute after:top-1 after:w-1.5 after:h-1.5 after:rounded-full after:bg-secondary" : "text-on-surface-variant hover:text-on-surface"}`}>
              <div className="relative flex items-center justify-center">
                <span className="material-symbols-outlined text-[23px]" style={a ? ({ fontVariationSettings: "'FILL' 1" } as React.CSSProperties) : undefined}>{n.icon}</span>
                {n.badge ? <span className="absolute -top-1 -right-2 px-1 min-w-[15px] h-[15px] bg-primary text-on-primary text-[10px] font-label rounded-full flex items-center justify-center">{n.badge}</span> : null}
              </div>
              <span className="font-label text-[11px] leading-tight tracking-normal">{n.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function Footer() {
  const shopLinks = [
    { label: "All Perfumes", href: "/collection" },
    { label: "Flora royale", href: "/product/flora-royale" },
    { label: "pure purpose", href: "/product/pure-purpose" },
    { label: "rose majesty", href: "/product/rose-majesty" },
    { label: "black majesty", href: "/product/black-majesty" },
    { label: "Rawdah intence", href: "/product/rawdah-intence" },
    { label: "Ameer al oud", href: "/product/ameer-al-oud" },
    { label: "gold saffron", href: "/product/gold-saffron" },
  ];
  const scentLinks = [
    { label: "Floral", href: "/collection?category=floral" },
    { label: "Woody", href: "/collection?category=woody" },
    { label: "Oriental", href: "/collection?category=oriental" },
    { label: "Fresh", href: "/collection?category=fresh" },
    { label: "Citrus", href: "/collection?category=citrus" },
  ];
  const accountLinks = [
    { label: "My Account", href: "/account" },
    { label: "My Orders", href: "/orders" },
    { label: "Wishlist", href: "/wishlist" },
    { label: "Cart", href: "/cart" },
    { label: "Saved Addresses", href: "/addresses" },
  ];

  return (
    <footer className="hidden md:block w-full bg-surface-container-low text-on-surface pt-20 pb-12 mt-24 shadow-[0_-1px_12px_rgba(0,0,0,0.03)]">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 pb-16 border-b border-surface-container-highest">
          <div className="lg:col-span-2 pr-0 lg:pr-10">
            <span className="font-headline-md text-headline-md tracking-tight uppercase text-primary block mb-2">BAYT AL RAWDAH</span>
            <span className="font-label-md text-label-md tracking-[0.2em] text-secondary uppercase block mb-4">Signature Perfumes</span>
            <p className="font-body-md text-body-md text-on-surface-variant mb-6 leading-relaxed">Seven signature fragrances — floral, woody, oriental and fresh. Every product page lists its notes, concentration, size and price so you can choose with confidence.</p>
            <Link href="/collection" className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider hover:bg-secondary transition-colors">Shop the collection <span className="material-symbols-outlined text-base">arrow_forward</span></Link>
          </div>
          <div>
            <h4 className="font-title-md text-title-md uppercase tracking-wider text-primary mb-5">Shop Perfumes</h4>
            <ul className="space-y-3 font-body-sm text-body-sm text-on-surface-variant">
              {shopLinks.map((link) => <li key={link.href}><Link className="hover:text-primary transition-colors" href={link.href}>{link.label}</Link></li>)}
            </ul>
          </div>
          <div>
            <h4 className="font-title-md text-title-md uppercase tracking-wider text-primary mb-5">Shop by Scent</h4>
            <ul className="space-y-3 font-body-sm text-body-sm text-on-surface-variant">
              {scentLinks.map((link) => <li key={link.href}><Link className="hover:text-primary transition-colors" href={link.href}>{link.label}</Link></li>)}
            </ul>
            <h4 className="font-title-md text-title-md uppercase tracking-wider text-primary mt-8 mb-5">Your Account</h4>
            <ul className="space-y-3 font-body-sm text-body-sm text-on-surface-variant">
              {accountLinks.map((link) => <li key={link.href}><Link className="hover:text-primary transition-colors" href={link.href}>{link.label}</Link></li>)}
            </ul>
          </div>
          <div>
            <h4 className="font-title-md text-title-md uppercase tracking-wider text-primary mb-5">Find Your Scent</h4>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">Search by perfume name or note — rose, oud, saffron, jasmine, amber or musk — and compare all seven fragrances side by side.</p>
            <Link href="/collection" className="inline-flex items-center gap-2 font-label-md text-label-md uppercase tracking-wider text-primary font-semibold hover:text-secondary"><span>Browse all perfumes</span><span className="material-symbols-outlined text-xs">arrow_forward</span></Link>
          </div>
        </div>
        <div className="pt-10 flex flex-col md:flex-row items-center justify-between gap-6 font-body-sm text-body-sm text-on-surface-variant">
          <div className="flex flex-wrap items-center gap-6 font-label-md text-label-md uppercase tracking-widest"><span>© 2026 BAYT AL RAWDAH</span><span>•</span><Link className="hover:text-primary transition-colors" href="/collection">All Perfumes</Link><span>•</span><Link className="hover:text-primary transition-colors" href="/orders">My Orders</Link><span>•</span><Link className="hover:text-primary transition-colors" href="/account">My Account</Link></div>
          <div className="flex items-center gap-4 text-xs font-label-md tracking-wider uppercase text-on-surface-variant"><span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm text-secondary">lock</span>Secure Checkout</span><span>•</span><span>Pan-India Delivery</span></div>
        </div>
      </div>
    </footer>
  );
}

export function PageShell({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className="bg-surface text-on-surface antialiased selection:bg-secondary-fixed selection:text-on-secondary-fixed min-h-screen flex flex-col">
      <TopBar />
      <main className={`flex-1 flex flex-col relative w-full bg-surface pt-16 pb-[88px] md:pt-28 md:pb-0 ${className}`}>{children}</main>
      <Footer />
      <BottomNav />
    </div>
  );
}
