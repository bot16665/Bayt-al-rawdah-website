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
  const flagship = allProducts.find(p => p.slug === "santal-nocturne") || allProducts[0];

  return (
    <PageShell>
      {/* Mobile hero (unchanged) */}
      <section className="md:hidden px-margin pt-space-sm pb-space-xl">
        <div className="relative w-full rounded-xl overflow-hidden shadow-sm bg-surface-container-high min-h-[520px] flex items-end">
          <div className="absolute inset-0 bg-cover bg-center" style={{backgroundImage:"url('https://lh3.googleusercontent.com/aida-public/AB6AXuAWLqywjgiTbCyZswiCBupGBuB9aifMTn1oNp-s5meopQSqklwQ-0MYqtgNencs0LhsFAshxb3ZWpn4WDqRMcuAA043weFCLlYuXepZT6J9dWCa7UXC11HwhKzfmpzC1EpSttjK37woMXoag1AikEAfbb4SdVT0kfiVodmdAXOhDTC7jxx6u7T38vFHthg8lq6qM6U0qtXpDnVut18wJG721uSUfZpgbdviqQoV5r9p')"}} />
          <div className="absolute inset-0 bg-gradient-to-t from-surface-container-high via-surface-container-high/40 to-transparent" />
          <div className="relative z-10 p-space-lg w-full">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface/90 backdrop-blur-md text-secondary text-label-md font-label tracking-wider uppercase shadow-sm mb-4"><span className="material-symbols-outlined text-[14px]" style={{fontVariationSettings:"'FILL' 1"}}>workspace_premium</span>Haute Parfumerie</span>
            <h1 className="font-headline text-display-lg-mobile text-on-surface tracking-normal mb-3 max-w-md">An Olfactory Journey in Every Drop</h1>
            <p className="font-body text-body-md text-on-surface-variant max-w-sm mb-6">Discover rare essences, masterfully macerated and bottled for the discerning connoisseur.</p>
            <div className="flex items-center gap-3"><Link href="/collection" className="h-12 px-6 bg-primary text-on-primary rounded-lg font-label text-label-lg tracking-wider uppercase font-semibold inline-flex items-center gap-2">Explore collection <span className="material-symbols-outlined text-[18px] text-secondary-fixed">east</span></Link></div>
          </div>
        </div>
      </section>

      <section className="md:hidden px-margin pb-space-xl">
        <div className="flex items-end justify-between mb-space-md">
          <div><span className="font-label text-label-md text-secondary uppercase tracking-wider font-semibold">Iconic Creations</span><h2 className="font-headline text-headline-lg-mobile text-primary mt-1">Bestsellers</h2></div>
          <Link href="/collection" className="font-label text-label-md text-secondary uppercase tracking-wider font-semibold">View all</Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {products.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* Desktop (matches desktop design refs, no promo bar) */}
      <div className="hidden md:block w-full">
        <section className="w-full max-w-7xl mx-auto px-6 lg:px-12 pt-6 pb-2">
          <div className="flex items-center justify-between text-on-surface-variant font-label-md text-label-md tracking-widest uppercase">
            <div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-secondary"></span><span>Maison Reserve No. 84 / 250 Batch</span></div>
            <div className="hidden lg:flex items-center gap-6"><span>Aged in Demijohn Carboys</span><span>•</span><span>Direct from Mysore &amp; Grasse Sanctuary</span><span>•</span><span className="text-secondary font-semibold">Limited Allocation</span></div>
            <div className="flex items-center gap-1.5 text-primary"><span className="material-symbols-outlined text-sm">schedule</span><span>Dispatched within 24H</span></div>
          </div>
        </section>

        <section className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 mb-4"><span className="font-label-md text-label-md uppercase tracking-[0.2em] text-secondary font-semibold">Artisanal Botanical Extraits</span><span className="w-8 h-[1px] bg-secondary/40"></span><span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">Winter Solstice MMXXIV</span></div>
              <h1 className="font-display text-display-lg text-primary tracking-tight leading-[1.08] mb-6">The Sacred Architecture of Scent.</h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed mb-8 max-w-xl">Rare botanical extraits distilled in artisanal micro-batches across Grasse and Mysore. Aged unhurried for 180 days in glass demijohn carboys to unleash sublime depth and sillage.</p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-10">
                <Link href="/collection" className="h-12 px-8 bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg tracking-wider uppercase transition-all duration-300 shadow-md hover:shadow-lg rounded flex items-center justify-center gap-2 group"><span>Explore Winter Solstice Harvest</span><span className="material-symbols-outlined text-sm transition-transform duration-200 group-hover:translate-x-1">arrow_forward</span></Link>
                <Link href="/collection" className="h-12 px-7 bg-surface-container hover:bg-surface-container-high text-primary font-label-lg text-label-lg tracking-wider uppercase transition-all duration-200 rounded flex items-center justify-center gap-2"><span className="material-symbols-outlined text-base text-secondary">calendar_today</span><span>Book Consultation</span></Link>
              </div>
              <div className="grid grid-cols-3 gap-4 pt-6 bg-surface-container-low p-4 rounded-xl">
                <div className="flex flex-col"><span className="font-label-md text-label-md uppercase text-secondary font-semibold">Extract Ratio</span><span className="font-price-md text-primary mt-0.5">32% Pure Absolute</span><span className="font-body-sm text-body-sm text-on-surface-variant">Zero synthetic enhancers</span></div>
                <div className="flex flex-col"><span className="font-label-md text-label-md uppercase text-secondary font-semibold">Slow Maturation</span><span className="font-price-md text-primary mt-0.5">180 Solar Cycles</span><span className="font-body-sm text-body-sm text-on-surface-variant">Unglazed flacon cellars</span></div>
                <div className="flex flex-col"><span className="font-label-md text-label-md uppercase text-secondary font-semibold">Tasting Sample</span><span className="font-price-md text-primary mt-0.5">Sealed 2ml Vial</span><span className="font-body-sm text-body-sm text-on-surface-variant">Try before breaking wax</span></div>
              </div>
            </div>
            <div className="lg:col-span-6 relative">
              <div className="relative w-full aspect-[4/5] overflow-hidden rounded-2xl shadow-2xl bg-surface-container">
                {flagship && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img alt={flagship.name} className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" src={flagship.imageUrl} />
                )}
                <div className="absolute bottom-6 left-6 right-6 p-5 bg-surface-bright/90 backdrop-blur-md rounded-xl shadow-lg flex items-center justify-between">
                  <div><span className="font-label-md text-label-md uppercase tracking-[0.15em] text-secondary block font-semibold">Flagship Extrait</span><h3 className="font-headline-sm text-headline-sm text-primary mt-0.5">{flagship?.name || "Santal Nocturne"}</h3><p className="font-body-sm text-body-sm text-on-surface-variant">{flagship?.notes || "Aged Mysore Sandalwood • Smoked Cardamom • Benzoin"}</p></div>
                  <div className="text-right pl-4"><span className="font-price-lg text-price-lg text-primary block leading-tight">{formatINR(flagship?.price ?? 2499)}</span><span className="font-label-md text-label-md text-secondary uppercase tracking-wider">{flagship?.volume ?? 50}{flagship?.unit?.toLowerCase() || "ml"} Extrait</span></div>
                </div>
                <div className="absolute top-6 right-6 w-16 h-16 rounded-full bg-primary/85 backdrop-blur-sm text-on-primary flex flex-col items-center justify-center p-2 text-center shadow-lg"><span className="material-symbols-outlined text-sm text-secondary-fixed">verified</span><span className="font-label-md text-[9px] uppercase tracking-tighter leading-none mt-1">100% Pure</span></div>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full bg-surface-container-low py-12">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                ["verified_user", "IFRA 50th Certified", "Strict compliance with global dermatological & non-toxic purity directives."],
                ["spa", "100% Raw Botanicals", "Cold-pressed organic resins, wild agarwood, and single-estate petal absolutes."],
                ["lock_open", "Unbroken Wax Seal", "Complimentary 2ml tester included. Return flacon if the wax seal stays intact."],
                ["flight_takeoff", "Climate Insured Air", "Temperature-stabilized express cargo packaging across all Indian pin codes."],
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
            <div><span className="font-label-md text-label-md uppercase tracking-[0.2em] text-secondary font-semibold block mb-2">Winter Botanical Distillation</span><h2 className="font-headline-lg text-headline-lg text-primary tracking-tight">The Extrait de Parfum Gallery</h2></div>
            <div className="mt-4 md:mt-0 flex items-center gap-3">
              <Link href="/collection" className="px-4 py-2 rounded-full bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider">All Extraits</Link>
              <Link href="/collection" className="px-4 py-2 rounded-full bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md uppercase tracking-wider transition-colors">Rare Woods</Link>
              <Link href="/collection" className="px-4 py-2 rounded-full bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md uppercase tracking-wider transition-colors">Floral Absolutes</Link>
              <Link href="/collection" className="px-4 py-2 rounded-full bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md uppercase tracking-wider transition-colors">Imperial Resins</Link>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.slice(0, 4).map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>

        <section className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-10">
          <div className="relative bg-surface-container-high rounded-3xl p-8 lg:p-14 overflow-hidden shadow-sm">
            <div className="absolute -right-20 -bottom-20 w-96 h-96 rounded-full bg-secondary/10 blur-3xl pointer-events-none"></div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
              <div className="lg:col-span-7">
                <span className="font-label-md text-label-md uppercase tracking-[0.25em] text-secondary font-bold block mb-3">AI &amp; Botanical Harmonization</span>
                <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight mb-4">Find Your Olfactory Signature in 60 Seconds</h2>
                <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl mb-8 leading-relaxed">Our interactive scent diagnostic deciphers your climate preferences, skin chemistry temperament, and sensory affinities to craft your personal fragrance wardrobe.</p>
                <div className="grid grid-cols-3 gap-4 mb-8">
                  {[["STEP 01","Scent Mood & Season"],["STEP 02","Sillage & Projection"],["STEP 03","Bespoke Flacon Match"]].map(([s,t]) => <div key={s} className="bg-surface p-3.5 rounded-xl shadow-sm"><span className="font-label-md text-label-md text-secondary font-bold">{s}</span><p className="font-body-sm text-body-sm text-primary font-semibold mt-1">{t}</p></div>)}
                </div>
                <div className="flex items-center gap-4">
                  <Link href="/collection" className="h-12 px-8 bg-primary hover:bg-secondary text-on-primary font-label-lg text-label-lg tracking-wider uppercase transition-colors rounded inline-flex items-center gap-2 shadow-md"><span>Begin Scent Diagnostic</span><span className="material-symbols-outlined text-sm">auto_awesome</span></Link>
                  <span className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1.5"><span className="material-symbols-outlined text-base text-secondary">thumb_up</span>Over 14,200 curated recommendations</span>
                </div>
              </div>
              <div className="lg:col-span-5 flex justify-center">
                <div className="w-full max-w-sm bg-surface p-6 rounded-2xl shadow-xl">
                  <div className="flex items-center justify-between pb-4 border-b border-surface-container"><div><span className="font-label-md text-label-md text-secondary uppercase tracking-wider">Diagnostic Profile</span><h4 className="font-title-md text-title-md text-primary mt-0.5">Harmonic Radar</h4></div><span className="px-2.5 py-1 bg-surface-container rounded font-label-md text-label-md text-on-surface">98.4% Match</span></div>
                  <div className="space-y-4 py-5">
                    {[["Woody Resins (Mysore Sandalwood)","88%","88%","bg-secondary"],["Spiced Solar Florals (Taif Rose)","72%","72%","bg-secondary"],["Smoky Balsams (Omani Luban)","94%","94%","bg-primary"]].map(([name,val,w,c]) => (
                      <div key={name as string}><div className="flex justify-between font-body-sm text-body-sm mb-1"><span className="text-primary font-medium">{name}</span><span className="text-secondary font-semibold">{val}</span></div><div className="w-full h-2 rounded-full bg-surface-container overflow-hidden"><div className={`${c} h-full rounded-full`} style={{width: w as string}}></div></div></div>
                    ))}
                  </div>
                  <div className="pt-4 border-t border-surface-container flex items-center justify-between font-label-md text-label-md uppercase tracking-wider text-on-surface-variant"><span>Personal Sillage</span><span className="text-primary font-semibold">Intimate to Moderate</span></div>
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
                <img className="w-full h-full object-cover" alt="Alembic copper distillation" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBKuy4EwaBGb9l05uyef5bT6YUlHGd5zQ-r_yC4dNb8ztpULn60xCKyqCaQFVPoggMdOYfzTSGTIHEAC1JQm3v8vuGIBOE6N8HH7Nn1ymT0DNOdZvWmAUtFRM5DNHrhS6l6Z2CaPbtxiuAzMMR_r5G4wCtn2VIUD-dEjsDw9Wj0ZDO7Alw5Hv1DdCZykqT9wCiNVpwPDBr6nUirJVTY9Tkhx12x5w_eUuZfKswu-Jfy" />
              </div>
              <div className="absolute -bottom-6 -right-6 w-44 bg-surface p-4 rounded-xl shadow-lg border border-surface-container hidden sm:block"><span className="font-label-md text-label-md text-secondary uppercase tracking-widest block font-bold">Harvest Note</span><span className="font-headline-sm text-headline-sm text-primary block mt-1">Batch 84</span><span className="font-body-sm text-body-sm text-on-surface-variant block mt-0.5">Alembic copper still distillation in Grasse, France</span></div>
            </div>
            <div className="lg:col-span-7">
              <span className="font-label-md text-label-md uppercase tracking-[0.2em] text-secondary font-semibold block mb-3">The Master Formulator Journal</span>
              <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight mb-6">Tariq Al-Rawdah &amp; The Philosophy of Slow Hydro-Distillation</h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed mb-6">In an era dominated by hyper-synthetic fast fashion perfumery, Bayt Al Rawdah remains faithful to the slow alembic copper still. Tariq Al-Rawdah collaborates directly with indigenous plantation stewards across Karnataka and the high valleys of Taif.</p>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed mb-8">Every harvest is strictly limited by nature: Mysore sandalwood trees must reach 30 years of maturity before respectful coppicing; petals must be collected in wicker baskets prior to 6:00 AM before the sun disperses the fragile aromatic volatile esters.</p>
              <div className="grid grid-cols-2 gap-6 pt-4 border-t border-surface-container"><div><span className="font-price-lg text-price-lg text-primary block">100%</span><span className="font-body-sm text-body-sm text-on-surface-variant mt-1 block">Sustainable ethical provenance with certified replanting partnerships.</span></div><div><span className="font-price-lg text-price-lg text-primary block">180 Days</span><span className="font-body-sm text-body-sm text-on-surface-variant mt-1 block">Patient cellar maceration prior to artisan wax hand-sealing.</span></div></div>
            </div>
          </div>
        </section>

        <section className="w-full bg-surface-container-low py-20">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="text-center max-w-2xl mx-auto mb-14"><span className="font-label-md text-label-md uppercase tracking-[0.2em] text-secondary font-semibold block mb-2">Connoisseur Reflections</span><h2 className="font-headline-lg text-headline-lg text-primary tracking-tight">The Words of Our Patrons</h2><p className="font-body-md text-body-md text-on-surface-variant mt-2">Dispatches from verified patrons across India’s most discerning circles.</p></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {q:"“Santal Nocturne reminds me of sacred heritage courtyards. The sandalwood concentration is astonishing.”", b:"The 2ml sample vial included let me test the fragrance on my skin all evening before opening the wax seal. Exquisite longevity that lingered easily for 14 hours.", n:"Rohit V. Singhania", l:"Mumbai, Maharashtra"},
                {q:"“Bakhoor Imperial holds the gravitas of ancient Omani royal courtrooms.”", b:"No screechy synthetic oud accords anywhere here. Pure, resinous dark frankincense paired with deep wood. The presentation box alone is museum-worthy.", n:"Dr. Ananya Rao", l:"Bengaluru, Karnataka"},
                {q:"“Rose Damascena is delicate, velvet-soft, and never overwhelming.”", b:"I used the online scent diagnostic quiz and it steered me perfectly towards this blend. Arrived in Delhi within 36 hours in cold-stabilized luxury wrapping.", n:"Malini K. Mehra", l:"New Delhi, NCR"},
              ].map((r) => (
                <div key={r.n} className="bg-surface rounded-2xl p-7 shadow-sm flex flex-col justify-between">
                  <div><div className="flex items-center gap-1 text-secondary mb-4">{Array.from({length:5}).map((_,i)=><span key={i} className="material-symbols-outlined text-base" style={{fontVariationSettings:"'FILL' 1"}}>star</span>)}</div><p className="font-headline-sm text-headline-sm text-primary leading-snug mb-3">{r.q}</p><p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{r.b}</p></div>
                  <div className="pt-6 mt-6 border-t border-surface-container flex items-center justify-between"><div><span className="font-title-md text-title-md text-primary block leading-tight">{r.n}</span><span className="font-body-sm text-body-sm text-on-surface-variant block mt-0.5">{r.l}</span></div><span className="font-label-md text-[10px] text-secondary bg-surface-container px-2 py-1 rounded uppercase">Verified Patron</span></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="w-full max-w-7xl mx-auto px-6 lg:px-12 py-16">
          <div className="bg-surface-container rounded-3xl p-8 lg:p-14 text-center max-w-4xl mx-auto relative overflow-hidden shadow-sm">
            <span className="font-label-md text-label-md uppercase tracking-[0.25em] text-secondary font-bold block mb-3">Confidential Gazette</span>
            <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight mb-4">Enter the Maison Circle</h2>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-xl mx-auto mb-8 leading-relaxed">Be the first to receive notifications of private harvest allocations, limited numbered flacons, and confidential invitations to our Mumbai &amp; Parisian salons.</p>
            <div className="max-w-md mx-auto flex flex-col sm:flex-row gap-3">
              <input className="flex-1 h-12 px-4 rounded-lg bg-surface text-primary font-body-sm text-body-sm placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-1 focus:ring-secondary shadow-sm" placeholder="Enter your confidential email" type="email" />
              <button className="h-12 px-7 rounded-lg bg-primary hover:bg-secondary text-on-primary font-label-lg text-label-lg uppercase tracking-wider transition-colors duration-200 shadow-md whitespace-nowrap" type="button">Join the Circle</button>
            </div>
            <span className="font-label-md text-[11px] text-on-surface-variant mt-4 block">No unrequested dispatches. Strict patron privacy maintained.</span>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
