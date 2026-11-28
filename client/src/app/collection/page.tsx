"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { PageShell } from "@/components/Shell";
import { ProductCard } from "@/components/ProductCard";
import { catalogApi } from "@/lib/catalog";
import { Product, Category } from "@/types";

export default function CollectionPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [filtersReady, setFiltersReady] = useState(false);

  useEffect(() => { catalogApi.categories().then(r=>setCategories(r.categories)).catch(()=>{}); }, []);

  // Read search/category from the URL so header and footer links open filtered results.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSearch(params.get("search") || "");
    setCategory(params.get("category") || "");
    setFiltersReady(true);
  }, []);

  useEffect(() => {
    if (!filtersReady) return;
    const params = new URLSearchParams(window.location.search);
    if (search) params.set("search", search); else params.delete("search");
    if (category) params.set("category", category); else params.delete("category");
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, [search, category, filtersReady]);

  useEffect(() => {
    if (!filtersReady) return;
    const t = setTimeout(() => {
      setLoading(true);
      catalogApi.products({ category: category || undefined, sort, search: search || undefined }).then(r=>setProducts(r.products)).finally(()=>setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [category, sort, search, filtersReady]);

  return (
    <PageShell>
      <div className="px-margin md:px-0 pt-space-sm md:pt-0 pb-space-md md:pb-0">
        {/* Mobile layout unchanged */}
        <div className="md:hidden">
          <nav className="flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant mb-4"><Link href="/" className="min-h-[44px] min-w-[44px] flex items-center justify-center">Home</Link><span>/</span><span className="text-primary font-medium">All Perfumes</span></nav>
          <div className="flex flex-col gap-1 mb-5">
            <span className="font-label text-label-md text-secondary uppercase tracking-[0.14em] font-semibold">The Collection</span>
            <h1 className="font-headline text-headline-lg-mobile text-primary tracking-tight">All Perfumes</h1>
            <p className="font-body text-body-sm text-on-surface-variant max-w-[340px] leading-relaxed">Browse all seven Bayt al Rawdah fragrances. Filter by scent family or search by name, note or description.</p>
          </div>
          <div className="flex items-center justify-between gap-3 mb-3">
            <span className="font-body text-body-sm text-on-surface-variant">Showing <strong className="text-primary font-semibold">{loading ? "…" : products.length}</strong> perfumes</span>
            <span className="font-label text-label-md text-secondary uppercase tracking-wider font-semibold">Filter &amp; sort</span>
          </div>
          <div className="sticky top-16 z-30 -mx-margin px-margin py-2.5 bg-surface/95 backdrop-blur-md mb-4 flex flex-col gap-2 shadow-[0_4px_12px_rgba(28,28,28,0.05)]">
            <div className="grid grid-cols-2 gap-2">
              <select aria-label="Filter by scent family" value={category} onChange={e=>setCategory(e.target.value)} className="h-11 w-full min-w-0 px-2 rounded-lg bg-surface-container-low font-label text-label-md text-primary"><option value="">All</option>{categories.map(c=><option key={c.id} value={c.slug}>{c.name}</option>)}</select>
              <select aria-label="Sort perfumes" value={sort} onChange={e=>setSort(e.target.value)} className="h-11 w-full min-w-0 px-2 rounded-lg bg-surface-container-low font-label text-label-md text-primary"><option value="newest">Newest</option><option value="price-asc">Price: Low to High</option><option value="price-desc">Price: High to Low</option><option value="rating">Highest Rating</option></select>
            </div>
            <div className="flex items-center bg-surface-container-low rounded-lg overflow-hidden shadow-sm"><span className="material-symbols-outlined text-[20px] text-on-surface-variant pl-3">search</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search perfumes, notes..." className="w-full h-11 bg-transparent px-3 font-body text-body-md text-on-surface placeholder:text-outline-variant focus:outline-none" /></div>
          </div>
          {loading ? <p className="font-body text-body-md text-on-surface-variant py-10 text-center">Loading perfumes...</p> : <div className="grid grid-cols-2 gap-3">{products.map(p => <ProductCard key={p.id} product={p} />)}</div>}
        </div>

        {/* Desktop layout per ref */}
        <div className="hidden md:block">
          <section className="relative bg-surface-container-low pt-16 pb-12 overflow-hidden">
            <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
              <div className="max-w-2xl">
                <nav className="flex items-center gap-2 font-label-md text-label-md text-on-surface-variant mb-4 uppercase tracking-wider"><Link href="/" className="hover:text-primary transition-colors">Home</Link><span className="text-secondary">/</span><span className="text-primary font-semibold">All Perfumes</span></nav>
                <span className="font-label-md text-label-md text-secondary uppercase tracking-[0.25em] font-semibold mb-2 block">The Collection</span>
                <h1 className="font-headline-lg text-headline-lg tracking-tight text-primary mb-3">All Perfumes</h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl">Seven signature fragrances, from soft florals to deep aged agarwood. Filter by scent family or search by perfume name, note or description to find your match.</p>
              </div>
              <div className="flex flex-col items-start md:items-end gap-2 text-right">
                <div className="flex items-center gap-2 bg-surface px-4 py-2.5 rounded-lg shadow-sm"><span className="material-symbols-outlined text-secondary text-base">verified</span><span className="font-body-sm text-body-sm text-on-surface font-medium">Showing {loading ? "…" : products.length} perfumes</span></div>
                <div className="flex items-center gap-2 font-label-md text-label-md text-on-surface-variant mt-1"><span>Sort Arrangement:</span>
                  <select value={sort} onChange={e=>setSort(e.target.value)} className="bg-transparent font-semibold text-primary focus:outline-none cursor-pointer"><option value="newest">Featured order</option><option value="price-asc">Price: Low to High</option><option value="price-desc">Price: High to Low</option><option value="rating">Highest Rating</option></select>
                </div>
              </div>
            </div>
            <div className="absolute -right-20 -top-20 w-96 h-96 rounded-full bg-secondary-fixed opacity-10 blur-3xl pointer-events-none"></div>
          </section>

          <div className="max-w-7xl mx-auto px-6 lg:px-12 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
              <aside className="lg:col-span-3">
                <div className="sticky top-32 bg-surface-container-low p-6 rounded-xl shadow-sm space-y-8">
                  <div className="flex items-center justify-between pb-2 border-b border-surface-container-high">
                    <div className="flex items-center gap-2 text-primary"><span className="material-symbols-outlined text-lg">tune</span><h2 className="font-title-md text-title-md tracking-tight uppercase">Filters</h2></div>
                    <button onClick={() => { setCategory(""); setSearch(""); setSort("newest"); }} className="font-label-md text-label-md text-secondary hover:text-primary uppercase font-semibold">Reset</button>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between"><h3 className="font-label-lg text-label-lg tracking-wider uppercase text-primary">Scent Families</h3><span className="material-symbols-outlined text-on-surface-variant text-sm">expand_less</span></div>
                    <div className="space-y-2.5">
                      <label className="flex items-center justify-between group cursor-pointer"><div className="flex items-center gap-3"><input checked={category === ""} onChange={()=>setCategory("")} className="w-4 h-4 rounded bg-surface-container accent-secondary text-primary focus:ring-0 cursor-pointer" type="checkbox"/><span className="font-body-md text-body-md text-on-surface group-hover:text-primary transition-colors">All Perfumes</span></div><span className="font-label-md text-label-md text-on-surface-variant bg-surface-container px-2 py-0.5 rounded-full">{products.length}</span></label>
                      {categories.map(c => (
                        <label key={c.id} className="flex items-center justify-between group cursor-pointer"><div className="flex items-center gap-3"><input checked={category === c.slug} onChange={()=>setCategory(category===c.slug?"":c.slug)} className="w-4 h-4 rounded bg-surface-container accent-secondary text-primary focus:ring-0 cursor-pointer" type="checkbox"/><span className="font-body-md text-body-md text-on-surface group-hover:text-primary transition-colors">{c.name}</span></div></label>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-3 pt-3 border-t border-surface-container-high">
                    <h2 className="font-label-lg text-label-lg tracking-wider uppercase text-primary">Search</h2>
                    <div className="flex items-center bg-surface rounded-lg overflow-hidden shadow-sm border border-surface-container-high"><span className="material-symbols-outlined text-[18px] text-on-surface-variant pl-3">search</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search perfumes, notes..." className="w-full bg-transparent px-3 py-2.5 font-body-sm text-body-sm text-on-surface placeholder:text-outline-variant focus:outline-none" /></div>
                  </div>
                  <div className="p-4 bg-surface-container rounded-lg mt-6"><div className="flex items-center gap-2 text-secondary mb-1"><span className="material-symbols-outlined text-base">search</span><span className="font-label-md text-label-md uppercase tracking-wider font-semibold">Search by Note</span></div><p className="font-body-sm text-[12px] text-on-surface-variant leading-relaxed">Try a perfume name or a note such as rose, oud, saffron, amber, jasmine or musk. Every product page lists its full note profile.</p></div>
                </div>
              </aside>

              <main className="lg:col-span-9 flex flex-col gap-8">
                <div className="flex flex-wrap items-center gap-2 bg-surface-container-low p-3.5 rounded-xl">
                  <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant pr-2">Active Filters:</span>
                  {category ? <div className="flex items-center gap-1.5 bg-surface px-3 py-1 rounded-full text-primary font-body-sm text-[12px] shadow-sm"><span>{categories.find(c=>c.slug===category)?.name || category}</span><button onClick={()=>setCategory("")} className="material-symbols-outlined text-xs text-on-surface-variant hover:text-primary" type="button">close</button></div> : <span className="font-body-sm text-body-sm text-on-surface-variant">All perfumes</span>}
                  {search ? <div className="flex items-center gap-1.5 bg-surface px-3 py-1 rounded-full text-primary font-body-sm text-[12px] shadow-sm"><span>{search}</span><button onClick={()=>setSearch("")} className="material-symbols-outlined text-xs text-on-surface-variant hover:text-primary" type="button">close</button></div> : null}
                  <button onClick={() => { setCategory(""); setSearch(""); }} className="font-label-md text-label-md uppercase text-secondary ml-auto hover:underline pr-1" type="button">Clear Filters</button>
                </div>
                {loading ? <p className="font-body text-body-md text-on-surface-variant py-10 text-center">Loading perfumes...</p> : <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">{products.map(p => <ProductCard key={p.id} product={p} />)}</div>}
              </main>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
