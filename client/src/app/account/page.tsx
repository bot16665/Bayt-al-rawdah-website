"use client";
import Link from "next/link";
import { PageShell } from "@/components/Shell";
import { AuthGuard } from "@/components/AuthGuard";
import { useAuth } from "@/context/AuthContext";

export default function AccountPage() {
  const { user, logout } = useAuth();
  return (
    <PageShell>
      <AuthGuard>
        <div className="px-margin md:px-6 lg:px-12 pt-4 md:pt-10 pb-8 md:pb-16 md:max-w-7xl md:mx-auto">
          <div className="md:grid md:grid-cols-12 md:gap-8 lg:gap-10">
            <aside className="hidden md:block md:col-span-4 lg:col-span-3">
              <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm sticky top-32">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-full bg-surface-container-high flex items-center justify-center text-primary"><span className="material-symbols-outlined text-[28px]">person</span></div>
                  <div className="min-w-0"><p className="font-label-md text-label-md text-secondary uppercase tracking-wider font-semibold">My Account</p><p className="font-title-md text-title-md text-primary truncate">{user?.firstName} {user?.lastName}</p></div>
                </div>
                <nav className="flex flex-col gap-1">
                  {[{href:"/account",icon:"person",label:"Dashboard"},{href:"/orders",icon:"orders",label:"My Orders"},{href:"/addresses",icon:"location_on",label:"Saved Addresses"},{href:"/wishlist",icon:"favorite",label:"Wishlist"},{href:"/cart",icon:"shopping_bag",label:"Cart"}].map((i)=>(
                    <Link key={i.href} href={i.href} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-body-sm text-body-sm transition-colors ${i.href==="/account"?"bg-surface-container text-primary font-semibold":"text-on-surface-variant hover:bg-surface-container-low hover:text-primary"}`}><span className="material-symbols-outlined text-[18px]">{i.icon}</span>{i.label}</Link>
                  ))}
                </nav>
                <button onClick={logout} className="mt-6 w-full h-11 rounded-lg bg-surface-container-high text-on-surface font-label-md text-label-md uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-surface-container-highest transition-colors"><span className="material-symbols-outlined text-[18px]">logout</span>Sign Out</button>
              </div>
            </aside>

            <div className="md:col-span-8 lg:col-span-9">
              <section className="bg-surface-container-lowest rounded-xl md:rounded-2xl p-space-md md:p-8 shadow-sm flex items-center gap-space-md mb-space-md md:mb-6">
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-surface-container-high flex items-center justify-center text-primary"><span className="material-symbols-outlined text-[28px] md:text-[32px]">person</span></div>
                <div className="min-w-0 flex-1">
                  <span className="font-label-md text-label-md text-secondary uppercase tracking-wider font-semibold">My Account</span>
                  <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-primary truncate">{user?.firstName} {user?.lastName}</h1>
                  <p className="font-body text-body-sm md:text-body-md text-on-surface-variant truncate">{user?.email}</p>
                </div>
                <div className="hidden md:flex items-center gap-3">
                  <div className="bg-surface-container-low rounded-xl px-4 py-3 text-center"><p className="font-label-md text-label-md text-on-surface-variant uppercase">Member since</p><p className="font-title-md text-title-md text-primary">{user?.createdAt ? new Date(user.createdAt).getFullYear() : "—"}</p></div>
                  <div className="bg-surface-container-low rounded-xl px-4 py-3 text-center"><p className="font-label-md text-label-md text-on-surface-variant uppercase">Account</p><p className="font-title-md text-title-md text-secondary">Active</p></div>
                </div>
              </section>

              <section className="bg-surface-container-lowest rounded-xl md:rounded-2xl shadow-sm overflow-hidden">
                {[
                  { href: "/orders", icon: "orders", label: "My Orders", sub: "Review and reorder your fragrances" },
                  { href: "/addresses", icon: "location_on", label: "Saved Addresses", sub: "Manage delivery locations" },
                  { href: "/wishlist", icon: "favorite", label: "Wishlist", sub: "Perfumes you saved for later" },
                  { href: "/cart", icon: "shopping_bag", label: "Cart", sub: "Review items before checkout" },
                ].map((item, i) => (
                  <Link key={item.href} href={item.href} className={`flex items-center gap-space-md p-space-md md:p-5 hover:bg-surface-container-low transition-colors ${i ? "border-t border-surface-container-high/60" : ""}`}>
                    <div className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-surface-container-low flex items-center justify-center text-secondary"><span className="material-symbols-outlined text-[20px]">{item.icon}</span></div>
                    <div className="flex-1 min-w-0"><p className="font-title-md text-title-md text-on-surface">{item.label}</p><p className="font-body-sm text-body-sm text-on-surface-variant truncate">{item.sub}</p></div>
                    <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
                  </Link>
                ))}
              </section>

              <button onClick={logout} className="md:hidden mt-space-md w-full h-12 rounded-lg bg-surface-container-high text-on-surface font-label-lg text-label-lg uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-surface-container-highest transition-colors">
                <span className="material-symbols-outlined text-[18px]">logout</span>Sign Out
              </button>
            </div>
          </div>
        </div>
      </AuthGuard>
    </PageShell>
  );
}
