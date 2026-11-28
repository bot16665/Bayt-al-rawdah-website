import { PageShell } from "@/components/Shell";
import Link from "next/link";
import { catalogApi } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Home() {
  let allProducts = [] as Awaited<ReturnType<typeof catalogApi.products>>["products"];
  try { allProducts = (await catalogApi.products()).products; } catch {}
  const products = allProducts.slice(0, 8);
  const flagship = allProducts.find(p => p.slug === "flora-royale") || allProducts[0];
  const spotlight = allProducts.find(p => p.slug === "ameer-al-oud") || allProducts[0];
  const minPrice = allProducts.length ? Math.min(...allProducts.map(p => p.price)) : 788;

  const scentFamilies = [
    { slug: "floral", label: "Floral", copy: "Rose, jasmine & peony", icon: "local_florist" },
    { slug: "woody", label: "Woody", copy: "Agarwood, leather & incense", icon: "forest" },
    { slug: "oriental", label: "Oriental", copy: "Amber, saffron & vanilla", icon: "sparkles" },
    { slug: "fresh", label: "Fresh", copy: "Green tea, iris & musk", icon: "air" },
  ];

  return (
    <PageShell>
      {/* Mobile hero */}
      <section className="md:hidden px-margin pt-space-sm pb-space-xl">
        <div className="relative w-full rounded-xl overflow-hidden shadow-sm bg-surface-container-high min-h-[520px] flex items-end">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/products/main_page.jpeg" alt="Bayt al Rawdah signature perfumes" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-surface-container-high via-surface-container-high/40 to-transparent" />
          <div className="relative z-10 p-space-lg w-full">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface/90 backdrop-blur-md text-secondary text-label-md font-label tracking-wider uppercase shadow-sm mb-4"><span className="material-symbols-outlined text-[14px]" style={{fontVariationSettings:"'FILL' 1"}}>workspace_premium</span>Signature Perfumes</span>
            <h1 className="font-headline text-display-lg-mobile text-on-surface tracking-normal mb-3 max-w-md">Your Signature Scent Awaits</h1>
            <p className="font-body text-body-md text-on-surface-variant max-w-sm mb-6">Explore seven considered fragrances — from soft florals to deep, aged agarwood — each made to leave a lasting impression.</p>
            <div className="flex items-center gap-3"><Link href="/collection" className="h-12 px-6 bg-primary text-on-primary rounded-lg font-label text-label-lg tracking-wider uppercase font-semibold inline-flex items-center gap-2">Shop all perfumes <span className="material-symbols-outlined text-[18px] text-secondary-fixed">east</span></Link></div>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-on-surface-variant font-label text-label-md">
              <span className="inline-flex items-center gap-1"><span className="material-symbols-outlined text-[14px] text-secondary">auto_stories</span>7 fragrances</span>
              <span className="inline-flex items-center gap-1"><span className="material-symbols-outlined text-[14px] text-secondary">payments</span>From {formatINR(minPrice)}</span>
              <span className="inline-flex items-center gap-1"><span className="material-symbols-outlined text-[14px] text-secondary">straighten</span>50 ml</span>
            </div>
          </div>
        </div>
      </section>

      <section className="md:hidden px-margin pb-space-xl">
        <div className="flex items-end justify-between mb-space-md">
          <div><span className="font-label text-label-md text-secondary uppercase tracking-wider font-semibold">The Collection</span><h2 className="font-headline text-headline-lg-mobile text-primary mt-1">Signature Scents</h2></div>
          <Link href="/collection" className="min-h-[44px] flex items-center font-label text-label-md text-secondary uppercase tracking-wider font-semibold">View all</Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {products.slice(0, 4).map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="md:hidden px-margin pb-space-xl">
        <div className="rounded-2xl bg-surface-container-low overflow-hidden shadow-sm">
          <div className="relative min-h-[160px] bg-gradient-to-br from-surface-container-high via-surface-container to-surface-container-low p-5 flex items-end justify-between gap-3 overflow-hidden">
            <div className="relative z-10 max-w-[62%]">
              <span className="font-label text-label-md uppercase tracking-[0.18em] text-secondary font-semibold">Shop by scent</span>
              <h2 className="font-headline text-headline-md text-primary mt-1">Find the note that feels like you.</h2>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/products/ameer_al_oud.png" alt="Ameer al oud fragrance" className="relative z-10 h-32 w-24 object-contain object-bottom drop-shadow-md shrink-0" />
          </div>
          <div className="grid grid-cols-2">
            {scentFamilies.map(({ slug, label, copy }) => (
              <Link key={slug} href={`/collection?category=${slug}`} className="flex items-start gap-2.5 min-h-[86px] p-3.5 border-b border-r border-surface-container-high active:bg-surface-container transition-colors">
                <span className="material-symbols-outlined text-secondary text-lg shrink-0">{iconForScent(slug)}</span>
                <span><span className="font-label text-label-md text-primary font-semibold block">{label}</span><span className="font-body text-[11px] text-on-surface-variant block leading-tight mt-0.5">{copy}</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Mobile featured fragrance */}
      <section className="md:hidden px-margin pb-space-xl">
        <div className="flex items-end justify-between mb-space-md">
          <div>
            <span className="font-label text-label-md text-secondary uppercase tracking-wider font-semibold">Featured Fragrance</span>
            <h2 className="font-headline text-headline-lg-mobile text-primary mt-1">{spotlight?.name || "Ameer al oud"}</h2>
          </div>
          <Link href={`/product/${spotlight?.slug || "ameer-al-oud"}`} className="min-h-[44px] min-w-[44px] flex items-center justify-center font-label text-label-md text-secondary uppercase tracking-wider font-semibold">View</Link>
        </div>
        <Link href={`/product/${spotlight?.slug || "ameer-al-oud"}`} className="flex bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm active:scale-[0.99] transition-transform">
          <div className="relative w-[40%] shrink-0 self-stretch bg-surface-container-low">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={spotlight?.imageUrl || "/products/ameer_al_oud.png"} alt={spotlight?.name || "Ameer al oud"} className="absolute inset-0 w-full h-full object-contain p-2" />
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface/90 backdrop-blur-md text-primary font-label text-[11px] font-bold uppercase tracking-wider shadow-sm">{spotlight?.badge || "Featured"}</span>
          </div>
          <div className="flex-1 min-w-0 p-4 flex flex-col justify-between gap-4">
            <div className="min-w-0">
              <h3 className="font-headline text-headline-md text-primary leading-snug">{spotlight?.name || "Ameer al oud"}</h3>
              <p className="font-body text-body-sm text-on-surface-variant mt-2 line-clamp-3">{spotlight?.notes || "Aged Assam Agarwood, Rose, Saffron, Leather, Frankincense"}</p>
            </div>
            <div>
              <span className="font-price-lg text-price-lg text-primary block">{formatINR(spotlight?.price || 2200)}</span>
              <div className="mt-3 pt-3 border-t border-surface-container flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-variant uppercase tracking-wider leading-tight">{spotlight?.volume || 50} {spotlight?.unit?.toLowerCase() || "ml"} · {spotlight?.gender || "Men"}</span>
                <span className="inline-flex items-center gap-0.5 font-label text-label-md text-secondary uppercase tracking-wider font-semibold shrink-0">View <span className="material-symbols-outlined text-[16px]">arrow_forward</span></span>
              </div>
            </div>
          </div>
        </Link>
      </section>

      {/* Mobile collection CTA */}
      <section className="md:hidden px-margin pb-space-xl">
        <div className="bg-surface-container rounded-2xl p-6 text-center">
          <span className="font-label text-label-md text-secondary uppercase tracking-[0.18em] font-semibold">The Full Collection</span>
          <h2 className="font-headline text-headline-lg-mobile text-primary mt-2">Find Your Next Signature Scent</h2>
          <p className="font-body text-body-sm text-on-surface-variant mt-2 leading-relaxed">Compare all seven fragrances by note, concentration and price, then choose the one that feels like you.</p>
          <Link href="/collection" className="mt-5 h-12 w-full rounded-lg bg-primary text-on-primary font-label text-label-lg uppercase tracking-wider font-semibold inline-flex items-center justify-center gap-2 shadow-sm">Shop all perfumes <span className="material-symbols-outlined text-[18px] text-secondary-fixed">arrow_forward</span></Link>
        </div>
      </section>

      {/* Desktop */}
      <div className="hidden md:block w-full">
        <section className="w-full max-w-7xl mx-auto px-6 lg:px-12 pt-6 pb-2">
          <div className="flex items-center justify-between text-on-surface-variant font-label-md text-label-md tracking-widest uppercase">
            <div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-secondary"></span><span>Seven Signature Fragrances</span></div>
            <div className="hidden lg:flex items-center gap-6"><span>Extrait &amp; Eau Fraîche</span><span>•</span><span>Floral, Woody, Oriental &amp; Fresh</span><span>•</span><span className="text-secondary font-semibold">Made to Last</span></div>
            <div className="flex items-center gap-1.5 text-primary"><span className="material-symbols-outlined text-sm">schedule</span><span>Fast Dispatch</span></div>
          </div>
        </section>

        <section className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 mb-4"><span className="font-label-md text-label-md uppercase tracking-[0.2em] text-secondary font-semibold">The Rawdah Collection</span><span className="w-8 h-[1px] bg-secondary/40"></span><span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">Seven Signature Scents</span></div>
              <h1 className="font-display text-display-lg text-primary tracking-tight leading-[1.08] mb-6">Your Signature Scent Starts Here.</h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed mb-8 max-w-xl">From the soft rose and jasmine of Flora royale to the deep, aged agarwood of Ameer al oud, every fragrance in our collection is composed to be remembered long after it is worn.</p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-10">
                <Link href="/collection" className="h-12 px-8 bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg tracking-wider uppercase transition-all duration-300 shadow-md hover:shadow-lg rounded flex items-center justify-center gap-2 group"><span>Shop All Perfumes</span><span className="material-symbols-outlined text-sm transition-transform duration-200 group-hover:translate-x-1">arrow_forward</span></Link>
                <Link href="/product/ameer-al-oud" className="h-12 px-7 bg-surface-container hover:bg-surface-container-high text-primary font-label-lg text-label-lg tracking-wider uppercase transition-all duration-200 rounded flex items-center justify-center gap-2"><span className="material-symbols-outlined text-base text-secondary">favorite</span><span>Discover Ameer al oud</span></Link>
              </div>
              <div className="grid grid-cols-3 gap-4 pt-6 bg-surface-container-low p-4 rounded-xl">
                <div className="flex flex-col"><span className="font-label-md text-label-md uppercase text-secondary font-semibold">The Collection</span><span className="font-price-md text-primary mt-0.5">7 Fragrances</span><span className="font-body-sm text-body-sm text-on-surface-variant">Something for every mood</span></div>
                <div className="flex flex-col"><span className="font-label-md text-label-md uppercase text-secondary font-semibold">Each Flacon</span><span className="font-price-md text-primary mt-0.5">50 ML</span><span className="font-body-sm text-body-sm text-on-surface-variant">Extrait &amp; eau fraîche</span></div>
                <div className="flex flex-col"><span className="font-label-md text-label-md uppercase text-secondary font-semibold">Starting At</span><span className="font-price-md text-primary mt-0.5">{formatINR(minPrice)}</span><span className="font-body-sm text-body-sm text-on-surface-variant">Rawdah intence</span></div>
              </div>
            </div>
            <div className="lg:col-span-6 relative">
              <div className="relative w-full aspect-[4/5] overflow-hidden rounded-2xl shadow-2xl bg-surface-container">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt="Bayt al Rawdah perfume collection" className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" src="/products/main_page.jpeg" />
                <div className="absolute bottom-6 left-6 right-6 p-5 bg-surface-bright/90 backdrop-blur-md rounded-xl shadow-lg flex items-center gap-4">
                  {flagship && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img alt={flagship.name} className="h-14 w-12 rounded-md object-cover shadow-sm shrink-0" src={flagship.imageUrl} />
                  )}
                  <div className="min-w-0 flex-1"><span className="font-label-md text-label-md uppercase tracking-[0.15em] text-secondary block font-semibold">Bestseller</span><h3 className="font-headline-sm text-headline-sm text-primary mt-0.5 truncate">{flagship?.name || "Flora royale"}</h3><p className="font-body-sm text-body-sm text-on-surface-variant truncate">{flagship?.notes || "Rose • Jasmine • Peony • White Musk"}</p></div>
                  <div className="text-right pl-2 shrink-0"><span className="font-price-lg text-price-lg text-primary block leading-tight">{formatINR(flagship?.price ?? 1000)}</span><span className="font-label-md text-label-md text-secondary uppercase tracking-wider">{flagship?.volume ?? 50}{flagship?.unit?.toLowerCase() || "ml"}</span></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full bg-surface-container-low py-12">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                ["auto_stories", "Seven Signature Scents", "A focused collection of fragrances, each with its own character."],
                ["spa", "Distinctive Notes", "Rose, oud, saffron, amber, vetiver and more — clearly described."],
                ["lock", "Carefully Packed", "Every flacon is sealed and packed before it leaves us."],
                ["local_shipping", "Pan-India Delivery", "Order online and have your fragrance delivered to your door."],
              ].map(([icon, title, body]) => (
                <div key={title} className="flex items-start gap-4 p-4 rounded-xl bg-surface shadow-sm transition-transform duration-200 hover:-translate-y-1">
                  <div className="w-12 h-12 rounded-lg bg-surface-container-high flex items-center justify-center text-secondary flex-shrink-0"><span className="material-symbols-outlined text-2xl">{icon}</span></div>
                  <div><h4 className="font-title-md text-title-md text-primary">{title}</h4><p className="font-body-sm text-body-sm text-on-surface-variant mt-1 leading-relaxed">{body}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div><span className="font-label-md text-label-md uppercase tracking-[0.2em] text-secondary font-semibold block mb-2">The Collection</span><h2 className="font-headline-lg text-headline-lg text-primary tracking-tight">Shop the Signature Scents</h2></div>
            <div className="mt-4 md:mt-0 flex items-center gap-3 flex-wrap">
              <Link href="/collection" className="px-4 py-2 rounded-full bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider">All Perfumes</Link>
              {scentFamilies.map(f => <Link key={f.slug} href={`/collection?category=${f.slug}`} className="px-4 py-2 rounded-full bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md uppercase tracking-wider transition-colors">{f.label}</Link>)}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.slice(0, 4).map(p => <ProductCard key={p.id} product={p} />)}
          </div>
          <div className="mt-10 text-center">
            <Link href="/collection" className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full border border-primary text-primary font-label-md text-label-md uppercase tracking-wider hover:bg-primary hover:text-on-primary transition-colors">View all seven fragrances <span className="material-symbols-outlined text-base">arrow_forward</span></Link>
          </div>
        </section>

        <section className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-10">
          <div className="relative bg-surface-container-high rounded-3xl p-8 lg:p-14 overflow-hidden shadow-sm">
            <div className="absolute -right-20 -bottom-20 w-96 h-96 rounded-full bg-secondary/10 blur-3xl pointer-events-none"></div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
              <div className="lg:col-span-7">
                <span className="font-label-md text-label-md uppercase tracking-[0.25em] text-secondary font-bold block mb-3">Shop by Scent Family</span>
                <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight mb-4">Not sure where to start?</h2>
                <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl mb-8 leading-relaxed">Choose the notes you love and explore the fragrances built around them. Every scent in our collection is described with its full note profile so you can find your match with confidence.</p>
                <div className="grid grid-cols-2 gap-4 mb-8">
                  {scentFamilies.map(f => <Link key={f.slug} href={`/collection?category=${f.slug}`} className="bg-surface p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow"><span className="font-title-md text-title-md text-primary flex items-center gap-2"><span className="material-symbols-outlined text-secondary text-lg">{iconForScent(f.slug)}</span>{f.label}</span><p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{f.copy}</p></Link>)}
                </div>
                <Link href="/collection" className="h-12 px-8 bg-primary hover:bg-secondary text-on-primary font-label-lg text-label-lg tracking-wider uppercase transition-colors rounded inline-flex items-center gap-2 shadow-md"><span>Browse All Perfumes</span><span className="material-symbols-outlined text-sm">arrow_forward</span></Link>
              </div>
              <div className="lg:col-span-5 flex justify-center">
                <div className="w-full max-w-sm bg-surface p-6 rounded-2xl shadow-xl">
                  <div className="flex items-center justify-between pb-4 border-b border-surface-container"><div><span className="font-label-md text-label-md text-secondary uppercase tracking-wider">Collected Notes</span><h4 className="font-title-md text-title-md text-primary mt-0.5">Our Signature Palette</h4></div><span className="px-2.5 py-1 bg-surface-container rounded font-label-md text-label-md text-on-surface">7 Scents</span></div>
                  <div className="space-y-4 py-5">
                    {[["Floral — rose, jasmine, peony", "2 scents", "60%", "bg-secondary"], ["Woody — agarwood, leather, incense", "2 scents", "60%", "bg-primary"], ["Oriental — saffron, amber, vanilla", "2 scents", "60%", "bg-secondary"], ["Fresh — green tea, iris, musk", "1 scent", "30%", "bg-primary"]].map(([name, val, w, c]) => (
                      <div key={name as string}><div className="flex justify-between font-body-sm text-body-sm mb-1"><span className="text-primary font-medium">{name}</span><span className="text-secondary font-semibold">{val}</span></div><div className="w-full h-2 rounded-full bg-surface-container overflow-hidden"><div className={`${c} h-full rounded-full`} style={{width: w as string}}></div></div></div>
                    ))}
                  </div>
                  <div className="pt-4 border-t border-surface-container flex items-center justify-between font-label-md text-label-md uppercase tracking-wider text-on-surface-variant"><span>Price Range</span><span className="text-primary font-semibold">{formatINR(minPrice)} – {formatINR(2200)}</span></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-5 relative">
              <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-surface-container shadow-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="w-full h-full object-cover" alt={spotlight?.name || "Ameer al oud"} src={spotlight?.imageUrl || "/products/ameer_al_oud.png"} />
              </div>
              <div className="absolute -bottom-6 -right-6 w-44 bg-surface p-4 rounded-xl shadow-lg border border-surface-container hidden sm:block"><span className="font-label-md text-label-md text-secondary uppercase tracking-widest block font-semibold">Featured Fragrance</span><span className="font-headline-sm text-headline-sm text-primary block mt-1">{spotlight?.name || "Ameer al oud"}</span><span className="font-body-sm text-body-sm text-on-surface-variant block mt-0.5">Aged agarwood, rose &amp; saffron</span></div>
            </div>
            <div className="lg:col-span-7">
              <span className="font-label-md text-label-md uppercase tracking-[0.2em] text-secondary font-semibold block mb-3">Inside the Collection</span>
              <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight mb-6">{spotlight?.name || "Ameer al oud"}</h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed mb-6">{spotlight?.description || "A regal oud composition built around deeply aged Assam agarwood. Warm rose and saffron soften the wood, while leather, frankincense, and a trace of vanilla create a majestic, long-wearing finish."}</p>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed mb-8">{spotlight?.notes || "Aged Assam Agarwood, Rose, Saffron, Leather, Frankincense"}</p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-8">
                <Link href={`/product/${spotlight?.slug || "ameer-al-oud"}`} className="h-12 px-8 bg-primary hover:bg-secondary text-on-primary font-label-lg text-label-lg tracking-wider uppercase transition-colors rounded inline-flex items-center justify-center gap-2"><span>View this fragrance</span><span className="material-symbols-outlined text-sm">arrow_forward</span></Link>
                <span className="font-price-lg text-price-lg text-primary self-center">{formatINR(spotlight?.price || 2200)}</span>
              </div>
              <div className="grid grid-cols-2 gap-6 pt-4 border-t border-surface-container"><div><span className="font-price-lg text-price-lg text-primary block">50 ML</span><span className="font-body-sm text-body-sm text-on-surface-variant mt-1 block">Extrait de parfum flacon</span></div><div><span className="font-price-lg text-price-lg text-primary block">{spotlight?.gender || "Men"}</span><span className="font-body-sm text-body-sm text-on-surface-variant mt-1 block">Composed for its wearer</span></div></div>
            </div>
          </div>
        </section>

        <section className="w-full bg-surface-container-low py-20">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="text-center max-w-2xl mx-auto mb-14"><span className="font-label-md text-label-md uppercase tracking-[0.2em] text-secondary font-semibold block mb-2">Explore More</span><h2 className="font-headline-lg text-headline-lg text-primary tracking-tight">More Fragrances to Discover</h2><p className="font-body-md text-body-md text-on-surface-variant mt-2">From the everyday freshness of pure purpose to the golden warmth of gold saffron.</p></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {allProducts.filter(p => p.slug !== "flora-royale" && p.slug !== "ameer-al-oud").slice(0, 3).map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>

        <section className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-16">
          <div className="bg-surface-container rounded-3xl p-8 lg:p-14 text-center max-w-4xl mx-auto relative overflow-hidden shadow-sm">
            <span className="font-label-md text-label-md uppercase tracking-[0.25em] text-secondary font-bold block mb-3">The Full Collection</span>
            <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight mb-4">Find Your Next Signature Scent</h2>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-xl mx-auto mb-8 leading-relaxed">Browse all seven fragrances with full notes, descriptions and pricing. Your next favourite is a click away.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/collection" className="h-12 px-8 rounded-lg bg-primary hover:bg-secondary text-on-primary font-label-lg text-label-lg uppercase tracking-wider transition-colors duration-200 shadow-md whitespace-nowrap">Shop All Perfumes</Link>
              <Link href="/product/flora-royale" className="h-12 px-8 rounded-lg bg-surface hover:bg-surface-container text-primary font-label-lg text-label-lg uppercase tracking-wider transition-colors duration-200 whitespace-nowrap">Start with Flora royale</Link>
            </div>
          </div>
        </section>
      </div>
    </PageShell>
  );
}

function iconForScent(slug: string) {
  if (slug === "floral") return "local_florist";
  if (slug === "woody") return "forest";
  if (slug === "oriental") return "sparkles";
  return "air";
}
