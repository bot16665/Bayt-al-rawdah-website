import { Concentration, Gender, ScentFamily } from '@prisma/client';

export type CatalogSeedProduct = {
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  categorySlug: string;
  concentration: Concentration;
  gender: Gender;
  scentFamily: ScentFamily;
  notes: string;
  volume: number;
  unit: string;
  price: number;
  compareAtPrice: number | null;
  discountPercent: number | null;
  imageUrl: string;
  images: string[];
  rating: number;
  reviewCount: number;
  badge: string | null;
  createdAt: Date;
  inStock: boolean;
};

// Listed in the requested display order. createdAt is set explicitly so the
// default "newest" catalog sort keeps this exact order.
export const catalogSeedProducts: CatalogSeedProduct[] = [
  {
    name: 'Flora royale',
    slug: 'flora-royale',
    description:
      'A radiant floral extrait that opens with dewy rose petals and soft green accords before settling into a heart of jasmine, peony, and orange blossom. A gentle veil of white musk and amber gives it a graceful, long-lasting finish. Elegant, fresh, and effortlessly royal.',
    shortDescription: 'A radiant floral extrait with rose, jasmine, and soft musk',
    categorySlug: 'floral',
    concentration: Concentration.Extrait,
    gender: Gender.Women,
    scentFamily: ScentFamily.Floral,
    notes: 'Rose, Jasmine, Peony, Orange Blossom, White Musk',
    volume: 50,
    unit: 'ML',
    price: 1000,
    compareAtPrice: null,
    discountPercent: null,
    imageUrl: '/products/flora_royale.png',
    images: ['/products/flora_royale.png'],
    rating: 0,
    reviewCount: 0,
    badge: 'Bestseller',
    createdAt: new Date('2026-11-07T00:00:00.000Z'),
    inStock: true,
  },
  {
    name: 'pure purpose',
    slug: 'pure-purpose',
    description:
      'A clean, mindful composition built around airy aldehydes, green tea, and fresh linen accords. Its heart of iris and vetiver keeps it refined, while soft cedar and skin musk create a calm, intimate dry-down. Made for everyday clarity without ever feeling ordinary.',
    shortDescription: 'A clean fresh extrait with green tea, iris, and skin musk',
    categorySlug: 'fresh',
    concentration: Concentration.EauFraiche,
    gender: Gender.Unisex,
    scentFamily: ScentFamily.Fresh,
    notes: 'Green Tea, Aldehydes, Iris, Vetiver, Skin Musk',
    volume: 50,
    unit: 'ML',
    price: 899,
    compareAtPrice: null,
    discountPercent: null,
    imageUrl: '/products/pure_purpose.png',
    images: ['/products/pure_purpose.png'],
    rating: 0,
    reviewCount: 0,
    badge: 'Pure & Clean',
    createdAt: new Date('2026-11-06T00:00:00.000Z'),
    inStock: true,
  },
  {
    name: 'rose majesty',
    slug: 'rose-majesty',
    description:
      'A majestic rose extrait inspired by royal gardens at first light. Luxurious Taif and Damask roses unfold with a touch of saffron, then deepen into oud, amber, and velvety musk. Rich yet balanced, it leaves a commanding floral trail that lingers beautifully.',
    shortDescription: 'A majestic rose extrait with saffron, oud, and amber',
    categorySlug: 'floral',
    concentration: Concentration.Extrait,
    gender: Gender.Women,
    scentFamily: ScentFamily.Floral,
    notes: 'Taif Rose, Damask Rose, Saffron, Oud, Amber',
    volume: 50,
    unit: 'ML',
    price: 1999,
    compareAtPrice: null,
    discountPercent: null,
    imageUrl: '/products/rose_majesty.png',
    images: ['/products/rose_majesty.png'],
    rating: 0,
    reviewCount: 0,
    badge: 'Royal Floral',
    createdAt: new Date('2026-11-05T00:00:00.000Z'),
    inStock: true,
  },
  {
    name: 'black majesty',
    slug: 'black-majesty',
    description:
      'A dark, authoritative extrait for evenings that deserve presence. Smoked cardamom and black pepper lead into a heart of leather, incense, and aged agarwood. A base of patchouli and tonka adds depth, creating a powerful trail with refined control.',
    shortDescription: 'A dark woody extrait with leather, incense, and agarwood',
    categorySlug: 'woody',
    concentration: Concentration.Extrait,
    gender: Gender.Men,
    scentFamily: ScentFamily.Woody,
    notes: 'Black Pepper, Cardamom, Leather, Incense, Agarwood',
    volume: 50,
    unit: 'ML',
    price: 1999,
    compareAtPrice: null,
    discountPercent: null,
    imageUrl: '/products/black_majesty.png',
    images: ['/products/black_majesty.png'],
    rating: 0,
    reviewCount: 0,
    badge: 'Nocturne Reserve',
    createdAt: new Date('2026-11-04T00:00:00.000Z'),
    inStock: true,
  },
  {
    name: 'Rawdah intence',
    slug: 'rawdah-intence',
    description:
      'Our most concentrated house signature, composed for remarkable staying power. Saffron and pink pepper ignite the opening, while a dense heart of oud, rose, and amber declares its character. A lingering base of musk and sandalwood makes it unmistakably Rawdah.',
    shortDescription: 'An intense house signature with saffron, oud, and amber',
    categorySlug: 'oriental',
    concentration: Concentration.Extrait,
    gender: Gender.Unisex,
    scentFamily: ScentFamily.Oriental,
    notes: 'Saffron, Pink Pepper, Oud, Rose, Amber, Sandalwood',
    volume: 50,
    unit: 'ML',
    price: 788,
    compareAtPrice: null,
    discountPercent: null,
    imageUrl: '/products/rawdah_intence.png',
    images: ['/products/rawdah_intence.png'],
    rating: 0,
    reviewCount: 0,
    badge: 'Intense',
    createdAt: new Date('2026-11-03T00:00:00.000Z'),
    inStock: true,
  },
  {
    name: 'Ameer al oud',
    slug: 'ameer-al-oud',
    description:
      'A regal oud composition built around deeply aged Assam agarwood. Warm rose and saffron soften the wood, while leather, frankincense, and a trace of vanilla create a majestic, long-wearing finish. A fragrance of quiet authority and unmistakable luxury.',
    shortDescription: 'A regal aged agarwood extrait with rose and saffron',
    categorySlug: 'woody',
    concentration: Concentration.Extrait,
    gender: Gender.Men,
    scentFamily: ScentFamily.Woody,
    notes: 'Aged Assam Agarwood, Rose, Saffron, Leather, Frankincense',
    volume: 50,
    unit: 'ML',
    price: 2200,
    compareAtPrice: null,
    discountPercent: null,
    imageUrl: '/products/ameer_al_oud.png',
    images: ['/products/ameer_al_oud.png'],
    rating: 0,
    reviewCount: 0,
    badge: 'Oud Royale',
    createdAt: new Date('2026-11-02T00:00:00.000Z'),
    inStock: true,
  },
  {
    name: 'gold saffron',
    slug: 'gold-saffron',
    description:
      'A luminous oriental extrait where golden saffron meets creamy amber and soft vanilla. A touch of bergamot brightens the opening, while sandalwood and warm musk give the composition a smooth, opulent finish. Rich, comforting, and beautifully refined.',
    shortDescription: 'A luminous oriental extrait with saffron, amber, and vanilla',
    categorySlug: 'oriental',
    concentration: Concentration.Extrait,
    gender: Gender.Unisex,
    scentFamily: ScentFamily.Oriental,
    notes: 'Saffron, Bergamot, Amber, Vanilla, Sandalwood, Warm Musk',
    volume: 50,
    unit: 'ML',
    price: 1100,
    compareAtPrice: null,
    discountPercent: null,
    imageUrl: '/products/gold_saffron.png',
    images: ['/products/gold_saffron.png'],
    rating: 0,
    reviewCount: 0,
    badge: 'Golden Hour',
    createdAt: new Date('2026-11-01T00:00:00.000Z'),
    inStock: true,
  },
];
