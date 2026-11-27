"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";

const desktopNav = [
  { href: "/", label: "Home", key: "home" },
  { href: "/collection", label: "Collections & Extraits", key: "collections" },
  { href: "/collection", label: "Bespoke Attars", key: "attars" },
  { href: "/collection", label: "Scent Discovery Quiz", key: "quiz" },
  { href: "/collection", label: "The Maison Heritage", key: "heritage" },
];

const mobileMenu = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/collection", label: "Collections & Extraits", icon: "grid_view" },
  { href: "/wishlist", label: "Private Reserve", icon: "favorite" },
  { href: "/cart", label: "Fragrance Bag", icon: "shopping_bag" },
  { href: "/orders", label: "My Orders", icon: "local_shipping" },
  { href: "/addresses", label: "Saved Addresses", icon: "location_on" },
];

export function TopBar() {
  const { cart } = useCart();
  const { items } = useWishlist();
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { setMenuOpen(false); }, [pathname]);
  const cartCount = cart?.items?.reduce((s, i) => s + i.quantity, 0) || 0;
  const cartTotal = cart?.items?.reduce((s, i) => s + i.product.price * i.quantity, 0) || 0;
  const isActive = (key: string) => {
    if (key === "home") return pathname === "/";
    if (key === "collections") return pathname.startsWith("/collection") || pathname.startsWith("/product");
    return false;
  };

  return (
    <>
      <header className="fixed top-0 w-full z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      {/* Mobile header */}
      <div className="md:hidden h-16 px-margin flex items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-xs">
          <button aria-label="Open Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)} className="w-11 h-11 flex items-center justify-center text-on-surface hover:text-secondary transition-colors"><span className="material-symbols-outlined text-[24px]">menu</span></button>
          <Link href="/collection" aria-label="Search Fragrances" className="w-11 h-11 flex items-center justify-center text-on-surface hover:text-secondary transition-colors"><span className="material-symbols-outlined text-[22px]">search</span></Link>
        </div>
        <Link href="/" className="flex items-center gap-space-xs">
          <span className="font-headline text-headline-sm font-semibold tracking-wider text-primary whitespace-nowrap">BAYT AL RAWDAH</span>
        </Link>
        <div className="flex items-center gap-space-xs">
          <Link href="/wishlist" aria-label="Wishlist" className="relative w-11 h-11 flex items-center justify-center text-on-surface hover:text-secondary transition-colors">
            <span className="material-symbols-outlined text-[22px]">favorite</span>
            {items.length > 0 && <span className="absolute top-2 right-2 w-4 h-4 bg-primary text-on-primary font-label text-[10px] leading-none rounded-full flex items-center justify-center">{items.length}</span>}
          </Link>
          <Link href="/cart" aria-label="Shopping Bag" className="relative w-11 h-11 flex items-center justify-center text-on-surface hover:text-secondary transition-colors">
            <span className="material-symbols-outlined text-[22px]">shopping_bag</span>
            {cartCount > 0 && <span className="absolute top-2 right-2 w-4 h-4 bg-secondary text-on-secondary font-label text-[10px] leading-none rounded-full flex items-center justify-center">{cartCount}</span>}
          </Link>
          <Link href={user ? "/account" : "/login"} className="pl-1">
            <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant"><span className="material-symbols-outlined text-[18px]">person</span></div>
          </Link>
        </div>
      </div>

      {/* Desktop header (no promo bar) */}
      <div className="hidden md:flex h-28 max-w-7xl mx-auto px-6 lg:px-12 flex-col justify-center">
        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-6">
            <button className="flex items-center gap-1.5 font-label-md text-label-md text-on-surface-variant hover:text-on-surface transition-colors" type="button"><span className="material-symbols-outlined text-base">language</span><span>₹ INR</span><span className="material-symbols-outlined text-xs">expand_more</span></button>
            <Link href="/collection" className="flex items-center gap-2 text-on-surface-variant hover:text-on-surface transition-colors"><span className="material-symbols-outlined text-lg">search</span><span className="font-label-md text-label-md hidden sm:inline tracking-wider uppercase">Search Olfactory Library</span></Link>
          </div>
          <div className="text-center">
            <Link href="/" className="block group"><span className="font-headline-lg text-headline-lg tracking-tight uppercase text-primary block leading-none">BAYT AL RAWDAH</span><span className="font-label-md text-label-md tracking-[0.25em] text-secondary uppercase block mt-1">Maison De Haute Parfumerie</span></Link>
          </div>
          <div className="flex items-center gap-6 justify-end">
            <Link href="/wishlist" className="relative text-on-surface-variant hover:text-on-surface transition-colors flex items-center"><span className="material-symbols-outlined text-xl">favorite</span>{items.length > 0 && <span className="absolute -top-1.5 -right-2 bg-secondary text-on-secondary font-label-md text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">{items.length}</span>}</Link>
            <Link href="/cart" className="relative text-on-surface-variant hover:text-on-surface transition-colors flex items-center gap-2.5">
              <div className="relative"><span className="material-symbols-outlined text-xl">shopping_bag</span>{cartCount > 0 && <span className="absolute -top-1.5 -right-2 bg-primary text-on-primary font-label-md text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">{cartCount}</span>}</div>
              <div className="hidden xl:flex flex-col text-left"><span className="font-label-md text-[10px] uppercase text-on-surface-variant leading-none">Bag</span><span className="font-price-md text-body-sm text-primary font-semibold leading-tight">₹{cartTotal.toLocaleString("en-IN")}</span></div>
            </Link>
            <Link href={user ? "/account" : "/login"} className="flex items-center gap-3 pl-4 border-l border-surface-variant">
              <div className="text-right hidden lg:block"><span className="block font-label-md text-label-md uppercase text-on-surface-variant leading-none">{user ? "Patron Concierge" : "Account"}</span><span className="block font-body-sm text-body-sm font-semibold text-primary leading-tight mt-0.5">{user ? `${user.firstName} ${user.lastName?.[0] || ""}.` : "Sign in"}</span></div>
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
          <div className="h-full w-[82%] max-w-xs bg-surface shadow-2xl flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 h-16 border-b border-surface-container-high shrink-0">
              <span className="font-headline-sm text-headline-sm text-primary tracking-wider uppercase">Maison Menu</span>
              <button aria-label="Close Menu" onClick={() => setMenuOpen(false)} className="w-10 h-10 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"><span className="material-symbols-outlined">close</span></button>
            </div>
            <nav className="flex flex-col p-3 overflow-y-auto">
              {mobileMenu.map(item => (
                <Link key={item.label} href={item.href} onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3 py-3 rounded-lg font-body-md text-body-md text-on-surface hover:bg-surface-container-low transition-colors">
                  <span className="material-symbols-outlined text-[20px] text-secondary">{item.icon}</span>{item.label}
                </Link>
              ))}
              <div className="h-px bg-surface-container-high my-2" />
              {user ? (
                <>
                  <Link href="/account" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3 py-3 rounded-lg font-body-md text-body-md text-on-surface hover:bg-surface-container-low transition-colors">
                    <span className="material-symbols-outlined text-[20px] text-secondary">person</span>Atelier Dashboard
                  </Link>
                  <button onClick={async () => { setMenuOpen(false); await logout(); }} className="flex items-center gap-3 px-3 py-3 rounded-lg font-body-md text-body-md text-error hover:bg-error-container/30 transition-colors text-left" type="button">
                    <span className="material-symbols-outlined text-[20px]">logout</span>Sign Out
                  </button>
                </>
              ) : (
                <Link href="/login" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3 py-3 rounded-lg font-body-md text-body-md text-on-surface hover:bg-surface-container-low transition-colors">
                  <span className="material-symbols-outlined text-[20px] text-secondary">login</span>Sign In / Create Account
                </Link>
              )}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const { items } = useWishlist();
  const nav = [
    { href: "/", icon: "home", label: "Home", key: "home" },
    { href: "/collection", icon: "grid_view", label: "Collections", key: "collections" },
    { href: "/collection", icon: "spa", label: "Scent Quiz", key: "quiz" },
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
      <div className="flex justify-around items-center h-16 px-space-xs">
        {nav.map((n) => {
          const a = active(n.href, n.key);
          return (
            <Link key={n.key} href={n.href} className={`flex flex-col items-center justify-center min-w-[56px] h-12 transition-all gap-0.5 ${a ? "text-primary font-semibold relative after:content-[''] after:absolute after:top-1 after:w-1.5 after:h-1.5 after:rounded-full after:bg-secondary" : "text-on-surface-variant hover:text-on-surface"}`}>
              <div className="relative flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]" style={a ? ({ fontVariationSettings: "'FILL' 1" } as React.CSSProperties) : undefined}>{n.icon}</span>
                {n.badge ? <span className="absolute -top-1 -right-2 px-1 min-w-[14px] h-[14px] bg-primary text-on-primary text-[9px] font-label rounded-full flex items-center justify-center">{n.badge}</span> : null}
              </div>
              <span className="font-label text-[10px] leading-tight tracking-normal">{n.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="hidden md:block w-full bg-surface-container-low text-on-surface pt-20 pb-12 mt-24 shadow-[0_-1px_12px_rgba(0,0,0,0.03)]">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 pb-16 border-b border-surface-container-highest">
          <div className="lg:col-span-2 pr-0 lg:pr-10">
            <span className="font-headline-md text-headline-md tracking-tight uppercase text-primary block mb-2">BAYT AL RAWDAH</span>
            <span className="font-label-md text-label-md tracking-[0.2em] text-secondary uppercase block mb-4">Artisanal Haute Parfumerie</span>
            <p className="font-body-md text-body-md text-on-surface-variant mb-6 leading-relaxed">Distilling sacred harvests, rare wild ouds, and precious ambergris into timeless olfactory compositions. Handcrafted in micro-batches conforming to strict IFRA botanical standards and traditional slow-aging rituals.</p>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-surface flex items-center justify-center text-secondary shadow-sm"><span className="material-symbols-outlined text-lg">verified_user</span></div>
              <div><span className="font-label-lg text-label-lg uppercase tracking-wider block text-primary">IFRA Certified &amp; Cruelty-Free</span><span className="font-body-sm text-body-sm text-on-surface-variant block">100% Verified Authentic Harvest Extracts</span></div>
            </div>
          </div>
          <div>
            <h4 className="font-title-md text-title-md uppercase tracking-wider text-primary mb-5">Client Care &amp; Concierge</h4>
            <ul className="space-y-3 font-body-sm text-body-sm text-on-surface-variant">
              <li><Link className="hover:text-primary transition-colors" href="/account">Private Olfactory Consultation</Link></li>
              <li><Link className="hover:text-primary transition-colors" href="/orders">Track Bespoke Dispatch</Link></li>
              <li><Link className="hover:text-primary transition-colors" href="/orders">Sealed Vial Exchange Policy</Link></li>
              <li><Link className="hover:text-primary transition-colors" href="/account">Patron Privilege Membership</Link></li>
              <li><Link className="hover:text-primary transition-colors" href="/collection">Care for Extrait Flacons</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-title-md text-title-md uppercase tracking-wider text-primary mb-5">Maison Boutiques</h4>
            <div className="space-y-4 font-body-sm text-body-sm text-on-surface-variant">
              <div><strong className="block font-title-md text-primary">Mumbai Sanctuary</strong><span>Taj Lands End, Bandra West</span><span className="block text-secondary font-label-md text-label-md mt-0.5">Private Salons by Appointment</span></div>
              <div><strong className="block font-title-md text-primary">Parisian Atelier</strong><span>18 Rue de la Paix, 75002 Paris</span></div>
              <div><strong className="block font-title-md text-primary">Dubai Flagship</strong><span>Fashion Avenue, The Dubai Mall</span></div>
            </div>
          </div>
          <div>
            <h4 className="font-title-md text-title-md uppercase tracking-wider text-primary mb-5">The Gazette Dispatch</h4>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">Receive private invitations to confidential harvest reserves and limited-edition extraits.</p>
            <div className="space-y-3">
              <div className="relative"><input className="w-full h-11 px-3.5 bg-surface text-on-surface font-body-sm text-body-sm border border-outline-variant focus:outline-none focus:border-secondary transition-colors placeholder:text-on-surface-variant/60 rounded" placeholder="Your email address" type="email" /><button className="absolute right-1.5 top-1.5 h-8 px-3 bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider hover:bg-surface-variant hover:text-on-surface transition-colors rounded" type="button">Join</button></div>
              <span className="font-label-md text-label-md text-on-surface-variant block">Strictly confidential. No unwarranted dispatches.</span>
            </div>
          </div>
        </div>
        <div className="pt-10 flex flex-col md:flex-row items-center justify-between gap-6 font-body-sm text-body-sm text-on-surface-variant">
          <div className="flex flex-wrap items-center gap-6 font-label-md text-label-md uppercase tracking-widest"><span>© 2025 BAYT AL RAWDAH HAUTE PARFUMERIE</span><span>•</span><a className="hover:text-primary transition-colors" href="#">Confidentiality &amp; Privacy</a><span>•</span><a className="hover:text-primary transition-colors" href="#">Terms of Heritage</a><span>•</span><a className="hover:text-primary transition-colors" href="#">Authenticity Guarantee</a></div>
          <div className="flex items-center gap-4 text-xs font-label-md tracking-wider uppercase text-on-surface-variant"><span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm text-secondary">lock</span>Secure Checkout</span><span>•</span><span>Express Air Cargo</span><span>•</span><span>Tamper-Proof Wax Sealed</span></div>
        </div>
      </div>
    </footer>
  );
}

export function PageShell({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className="bg-surface text-on-surface antialiased selection:bg-secondary-fixed selection:text-on-secondary-fixed min-h-screen flex flex-col">
      <TopBar />
      <main className={`flex-1 flex flex-col relative w-full bg-surface pt-16 pb-20 md:pt-28 md:pb-0 ${className}`}>{children}</main>
      <Footer />
      <BottomNav />
    </div>
  );
}
