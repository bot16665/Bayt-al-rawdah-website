import { PrismaClient, Concentration, Gender, ScentFamily } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.address.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  console.log('📂 Creating categories...');

  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'Woody',
        slug: 'woody',
        description: 'Oud & Sandal — Rich, warm, and earthy fragrances',
        icon: '🪵',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Floral',
        slug: 'floral',
        description: 'Jasmine & Rose — Elegant and romantic fragrances',
        icon: '🌹',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Oriental',
        slug: 'oriental',
        description: 'Amber & Vanilla — Exotic and opulent fragrances',
        icon: '✨',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Fresh',
        slug: 'fresh',
        description: 'Aqua & Mint — Clean and invigorating fragrances',
        icon: '💧',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Citrus',
        slug: 'citrus',
        description: 'Neroli & Lime — Bright and energizing fragrances',
        icon: '🍊',
      },
    }),
    prisma.category.create({
      data: {
        name: 'For Him',
        slug: 'for-him',
        description: 'Curated masculine fragrances',
        icon: '👔',
      },
    }),
    prisma.category.create({
      data: {
        name: 'For Her',
        slug: 'for-her',
        description: 'Curated feminine fragrances',
        icon: '👗',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Unisex',
        slug: 'unisex',
        description: 'Fragrances for everyone',
        icon: '⚜️',
      },
    }),
  ]);

  const categoryMap: Record<string, string> = {};
  for (const cat of categories) {
    categoryMap[cat.slug] = cat.id;
  }

  console.log('🧴 Creating products...');

  const products = [
    {
      name: 'Santal Nocturne',
      slug: 'santal-nocturne',
      description:
        'A masterfully blended extrait that opens with aromatic cardamom and transitions into the creamy warmth of aged sandalwood. The heart of papyrus adds an earthy sophistication, while the base of vanilla provides a lingering, addictive sweetness. Perfect for evening wear and special occasions.',
      shortDescription: 'A warm, woody extrait with sandalwood and vanilla',
      categoryId: categoryMap['woody'],
      concentration: Concentration.Extrait,
      gender: Gender.Unisex,
      scentFamily: ScentFamily.Woody,
      notes: 'Sandalwood, Cardamom, Papyrus & Vanilla',
      volume: 50,
      unit: 'ML',
      price: 2499,
      compareAtPrice: 3499,
      discountPercent: 28,
      imageUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuC5BbQz_Ic24Jl6TCLgzdzUP9gaH07QLinMEIoQZKpp_tcOUJeLBa8FjXKWsj5RMAshzIAKAj644AzzNWZBGJ08l75Z_2v3T4x_l66xsFQnLz1v9bU251h7KnygzhOtyURNrmZTmUMP3WWgZOhMi54PHuUXF6cuFuUQX7n8M3Kbvt_SetCp9bBpLV18gbjL7bvs_96TFksd8bZcDuMihcpJjgoAB9qxF7YsoAei8uwG',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuC5BbQz_Ic24Jl6TCLgzdzUP9gaH07QLinMEIoQZKpp_tcOUJeLBa8FjXKWsj5RMAshzIAKAj644AzzNWZBGJ08l75Z_2v3T4x_l66xsFQnLz1v9bU251h7KnygzhOtyURNrmZTmUMP3WWgZOhMi54PHuUXF6cuFuUQX7n8M3Kbvt_SetCp9bBpLV18gbjL7bvs_96TFksd8bZcDuMihcpJjgoAB9qxF7YsoAei8uwG',
      ],
      rating: 4.9,
      reviewCount: 340,
      badge: 'NO. 1 SELLER',
      inStock: true,
    },
    {
      name: 'Rose Damascena & Amber',
      slug: 'rose-damascena-amber',
      description:
        'An enchanting eau de parfum that captures the timeless elegance of Taif roses. The golden amber and benzoin tears create a warm, resinous base that complements the delicate floral heart. A fragrance that embodies femininity and grace.',
      shortDescription: 'An elegant floral EDP with Taif rose and amber',
      categoryId: categoryMap['floral'],
      concentration: Concentration.EDP,
      gender: Gender.Women,
      scentFamily: ScentFamily.Floral,
      notes: 'Taif Rose, Golden Amber, Benzoin Tears',
      volume: 50,
      unit: 'ML',
      price: 2199,
      compareAtPrice: 2999,
      discountPercent: 26,
      imageUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDnu4JZbTWLGNrJJZ1CdRP9kzJF5JiLRBwnS_sfaw4mJouDtdluvfzdrjQx9c0C_hTboTWOP-dncm9j_6MR4hfCymbqd5kGl0W-s2cxYH8Ucg5iM0XSEu487Uwm6S3alBREA37DJAEctjNkgEKbH6AhHLDLjxmRyyhVeDENdymgnjvP8GFPhSclYUOnCYoGorLyge3ruA7kW7KhqcziYtTDiUSqq96h4R6v98flb8Jj',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDnu4JZbTWLGNrJJZ1CdRP9kzJF5JiLRBwnS_sfaw4mJouDtdluvfzdrjQx9c0C_hTboTWOP-dncm9j_6MR4hfCymbqd5kGl0W-s2cxYH8Ucg5iM0XSEu487Uwm6S3alBREA37DJAEctjNkgEKbH6AhHLDLjxmRyyhVeDENdymgnjvP8GFPhSclYUOnCYoGorLyge3ruA7kW7KhqcziYtTDiUSqq96h4R6v98flb8Jj',
      ],
      rating: 4.8,
      reviewCount: 210,
      badge: null,
      inStock: true,
    },
    {
      name: 'Oud Al Malaki',
      slug: 'oud-al-malaki',
      description:
        'A regal pure parfum crafted with the finest aged Assam agarwood. The rich leather and precious saffron stigmas create an aura of authority and luxury. This is a fragrance for the man who commands respect and appreciates the finest things in life.',
      shortDescription: 'A regal pure parfum with aged agarwood and saffron',
      categoryId: categoryMap['woody'],
      concentration: Concentration.Extrait,
      gender: Gender.Men,
      scentFamily: ScentFamily.Woody,
      notes: 'Aged Assam Agarwood, Leather, Saffron Stigmas',
      volume: 50,
      unit: 'ML',
      price: 3299,
      compareAtPrice: 4500,
      discountPercent: 27,
      imageUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDgoqEPhZBP0bqEeZre4ObT86VH_Zi21XR_8ggYO8nBj-foCPvjo3OTyQQ3YgFz7lNghg9lX2I5T27FSBccnApI4hi3x9VAm21uANo-rXpvZGbEYkn-TTdtZO5UzpcNESciMoQNuxFa6q8R4A_yGrHdoHQ6_dh133yrsT9-1-58csiwyYJV1TjwbnNCnnDBlq5OQYE9jPKEEStk9Gn0CdcyKM4fyrrPl6lSJGly-rgE',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDgoqEPhZBP0bqEeZre4ObT86VH_Zi21XR_8ggYO8nBj-foCPvjo3OTyQQ3YgFz7lNghg9lX2I5T27FSBccnApI4hi3x9VAm21uANo-rXpvZGbEYkn-TTdtZO5UzpcNESciMoQNuxFa6q8R4A_yGrHdoHQ6_dh133yrsT9-1-58csiwyYJV1TjwbnNCnnDBlq5OQYE9jPKEEStk9Gn0CdcyKM4fyrrPl6lSJGly-rgE',
      ],
      rating: 5.0,
      reviewCount: 480,
      badge: 'ROYAL GRADE',
      inStock: true,
    },
    {
      name: 'Citrus Riviera',
      slug: 'citrus-riviera',
      description:
        'A refreshing eau fraîche that transports you to the sun-drenched Mediterranean coast. The sparkling Calabrian bergamot dances with delicate neroli blossom, while ocean musk adds a clean, breezy depth. Ideal for daily wear and warm weather.',
      shortDescription: 'A refreshing citrus eau fraîche with bergamot and neroli',
      categoryId: categoryMap['citrus'],
      concentration: Concentration.EauFraiche,
      gender: Gender.Unisex,
      scentFamily: ScentFamily.Citrus,
      notes: 'Calabrian Bergamot, Neroli Blossom, Ocean Musk',
      volume: 50,
      unit: 'ML',
      price: 1899,
      compareAtPrice: 2499,
      discountPercent: 24,
      imageUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDJLOI9HJ0hTJ9AEJZFdtDfoPADCQWYzKOYslUkN75GobJv0hGICHsGr5lNpBWLOxuc9S-3PnLCUxXBzCKRlKVh7qFkwnN9QwmO2C4H0tN-Om5XkGiiHwNxDER0cS-c6YjfL-r2U_0Ko6UqxdpW8HRP7otSdTAc7fT30yZ4RLT5a-UmX0lChLaxTieCsJbS-CfLtkRAefMQoRXbSJE7M_0PTWsFevHonNhVyGbwwBI6',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDJLOI9HJ0hTJ9AEJZFdtDfoPADCQWYzKOYslUkN75GobJv0hGICHsGr5lNpBWLOxuc9S-3PnLCUxXBzCKRlKVh7qFkwnN9QwmO2C4H0tN-Om5XkGiiHwNxDER0cS-c6YjfL-r2U_0Ko6UqxdpW8HRP7otSdTAc7fT30yZ4RLT5a-UmX0lChLaxTieCsJbS-CfLtkRAefMQoRXbSJE7M_0PTWsFevHonNhVyGbwwBI6',
      ],
      rating: 4.7,
      reviewCount: 190,
      badge: null,
      inStock: true,
    },
    {
      name: 'Bakhoor Imperial',
      slug: 'bakhoor-imperial',
      description:
        'A majestic extrait that captures the essence of Arabian incense ceremonies. The blend of precious incense, myrrh, and frankincense creates a transcendent olfactory experience. This fragrance tells the story of ancient trade routes and royal courts.',
      shortDescription: 'A majestic oriental extrait with incense and myrrh',
      categoryId: categoryMap['oriental'],
      concentration: Concentration.Extrait,
      gender: Gender.Unisex,
      scentFamily: ScentFamily.Oriental,
      notes: 'Incense, Myrrh, Frankincense',
      volume: 50,
      unit: 'ML',
      price: 2799,
      compareAtPrice: 3800,
      discountPercent: null,
      imageUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCNPW2aMAS-rjakfR4vPOz7Gw_CpL1zqFq5c-Trgjc2Dbxk3RyOGXE87XbDQlhNBiJorBdlflBQRIL9WajUnut29mmiTa-tSfkmtJHNt29FkmEELEejEDJ3h5Gypa1ldDTg9DdSEQ_5N7cBRxJTf0aZ8E8JBR_aYMZA7rAUfPjKxcLxlS1li7Y3g4zDeLyGhFbmQZ-6wmrUJ8oaE_qyhnMzZi4ICw9wCitKiQf7yPct',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCNPW2aMAS-rjakfR4vPOz7Gw_CpL1zqFq5c-Trgjc2Dbxk3RyOGXE87XbDQlhNBiJorBdlflBQRIL9WajUnut29mmiTa-tSfkmtJHNt29FkmEELEejEDJ3h5Gypa1ldDTg9DdSEQ_5N7cBRxJTf0aZ8E8JBR_aYMZA7rAUfPjKxcLxlS1li7Y3g4zDeLyGhFbmQZ-6wmrUJ8oaE_qyhnMzZi4ICw9wCitKiQf7yPct',
      ],
      rating: 0,
      reviewCount: 0,
      badge: 'New Batch',
      inStock: true,
    },
    {
      name: 'Velvet Musk & Iris',
      slug: 'velvet-musk-iris',
      description:
        'A luxurious limited edition eau de parfum that wraps you in a veil of soft musk and precious iris butter. The warm tonka bean adds a sweet, almond-like depth that makes this fragrance utterly irresistible. A true collector\'s piece.',
      shortDescription: 'A luxurious limited edition EDP with iris and musk',
      categoryId: categoryMap['floral'],
      concentration: Concentration.EDP,
      gender: Gender.Women,
      scentFamily: ScentFamily.Floral,
      notes: 'Iris Butter, Tonka, Soft Musk',
      volume: 50,
      unit: 'ML',
      price: 2399,
      compareAtPrice: 3200,
      discountPercent: null,
      imageUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCoWkO8l9kSiLfPEo6AjYgKALsTa_1pZcr1yqxgHiYatHnrxOAioU_xNzuk8pkH-01vMRd4iVL4QTagXASgz8v8PMiOt_l41ho92qndTevuO0PslSJ2fcdwz3dgaYxt4aKkCYIjPjWvAyNIxE24ZcMbWyl__chwWiMd190pp6wLuo_SBtuRg5kMvtffghPHKnGrkfienDF1PG4jvrm-XwQG9QAcU7XRKyams_C2UpRR',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCoWkO8l9kSiLfPEo6AjYgKALsTa_1pZcr1yqxgHiYatHnrxOAioU_xNzuk8pkH-01vMRd4iVL4QTagXASgz8v8PMiOt_l41ho92qndTevuO0PslSJ2fcdwz3dgaYxt4aKkCYIjPjWvAyNIxE24ZcMbWyl__chwWiMd190pp6wLuo_SBtuRg5kMvtffghPHKnGrkfienDF1PG4jvrm-XwQG9QAcU7XRKyams_C2UpRR',
      ],
      rating: 0,
      reviewCount: 0,
      badge: 'Limited Edition',
      inStock: true,
    },
    {
      name: 'Cardamom & Smoked Cedar',
      slug: 'cardamom-smoked-cedar',
      description:
        'A bold and contemporary eau de parfum that pairs aromatic cardamom with richly smoked cedarwood. This fragrance is for the modern man who appreciates craftsmanship and distinctive character. Freshly dropped and already making waves.',
      shortDescription: 'A bold EDP with cardamom and smoked cedarwood',
      categoryId: categoryMap['woody'],
      concentration: Concentration.EDP,
      gender: Gender.Men,
      scentFamily: ScentFamily.Woody,
      notes: 'Smoked Cedarwood, Cardamom',
      volume: 50,
      unit: 'ML',
      price: 2599,
      compareAtPrice: 3500,
      discountPercent: null,
      imageUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBLSKKewTgBR_23EYUFpLRjKf2BmB1yDvx7V4L-6ShKdzM2L3URpt_kNmoyS3ucNLL432s7O4cBT1N1faO33w-vJZo2nYiXeA2pHzlDWoHAQNQSu7fbkD9KWVZKtxGBkrsdpQDjR53CLcWOlPDMiCJ6FiNovTQmYGRAE_UHDp2LNRyGFNeawYO6iWYTSiKnVVP8bmfNLO0c79_jjzuL9CLVUHV7nPnm0buiAStCLk_G',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBLSKKewTgBR_23EYUFpLRjKf2BmB1yDvx7V4L-6ShKdzM2L3URpt_kNmoyS3ucNLL432s7O4cBT1N1faO33w-vJZo2nYiXeA2pHzlDWoHAQNQSu7fbkD9KWVZKtxGBkrsdpQDjR53CLcWOlPDMiCJ6FiNovTQmYGRAE_UHDp2LNRyGFNeawYO6iWYTSiKnVVP8bmfNLO0c79_jjzuL9CLVUHV7nPnm0buiAStCLk_G',
      ],
      rating: 0,
      reviewCount: 0,
      badge: 'Just Dropped',
      inStock: true,
    },
    {
      name: 'Saffron Blanc',
      slug: 'saffron-blanc',
      description:
        'A pure and refined extrait that marries the precious warmth of Kashmiri saffron with the supple elegance of white suede. This unisex masterpiece transitions beautifully from day to night, leaving a trail of sophistication wherever you go.',
      shortDescription: 'A refined extrait with Kashmiri saffron and white suede',
      categoryId: categoryMap['oriental'],
      concentration: Concentration.Extrait,
      gender: Gender.Unisex,
      scentFamily: ScentFamily.Oriental,
      notes: 'Kashmiri Saffron, White Suede',
      volume: 50,
      unit: 'ML',
      price: 2899,
      compareAtPrice: 3999,
      discountPercent: null,
      imageUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAV2NqYs6G3orsa0-xf6DliDsoFY6JPS_1QAJHNf5FxOaOCMQvoBG2OQIOdgzCfZlDZv6wBywPy0wt9BhUiOLFt1YFpU_9PLp3Ge6-RIi2XPa3E_kuQ2iOJyhXXAxLZ9_ojgWGFLXaHII-9h-SV9oMNbgqtyOmt3bWDOe2EEYUJCbuKLN9IwlyNVCpa6TThHCbhAjT7DbOMHBjynnu_YuBLJzILKUUSARXs2PZaVYIF',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAV2NqYs6G3orsa0-xf6DliDsoFY6JPS_1QAJHNf5FxOaOCMQvoBG2OQIOdgzCfZlDZv6wBywPy0wt9BhUiOLFt1YFpU_9PLp3Ge6-RIi2XPa3E_kuQ2iOJyhXXAxLZ9_ojgWGFLXaHII-9h-SV9oMNbgqtyOmt3bWDOe2EEYUJCbuKLN9IwlyNVCpa6TThHCbhAjT7DbOMHBjynnu_YuBLJzILKUUSARXs2PZaVYIF',
      ],
      rating: 0,
      reviewCount: 0,
      badge: 'Extrait Pure',
      inStock: true,
    },
    {
      name: 'Royal Oud Al Rawdah',
      slug: 'royal-oud-al-rawdah',
      description:
        'The signature fragrance of Bayt Al Rawdah. This extrait de parfum combines the finest royal oud with rich amber and smooth musk, creating an unmistakable presence. A tribute to the heritage of Arabian perfumery at its finest.',
      shortDescription: 'Our signature extrait with royal oud, amber, and musk',
      categoryId: categoryMap['woody'],
      concentration: Concentration.Extrait,
      gender: Gender.Men,
      scentFamily: ScentFamily.Woody,
      notes: 'Royal Oud, Amber, Musk',
      volume: 50,
      unit: 'ML',
      price: 2499,
      compareAtPrice: null,
      discountPercent: null,
      imageUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAhcRnpClOV9HLtFzKYdTW6Wc0OCis7_FNhWFq3-jL6d5T-3CtsU4TRnx3wWrloc9U6-LK-y8TsyhGZLZqZpC65Zx0QinNY-HCYmpz4q5GY4gr43m1e8BY85tYMIRMbEmsgB1ebQlbEDd4L4FggLH7r9kC9eO5am3cm-9vDqkPF98zqXV_2lhe9lVU3Hnua5DViIgBpOQmTrqkIupEfEnngckTdavUo51Gh9R3WbRzw',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAhcRnpClOV9HLtFzKYdTW6Wc0OCis7_FNhWFq3-jL6d5T-3CtsU4TRnx3wWrloc9U6-LK-y8TsyhGZLZqZpC65Zx0QinNY-HCYmpz4q5GY4gr43m1e8BY85tYMIRMbEmsgB1ebQlbEDd4L4FggLH7r9kC9eO5am3cm-9vDqkPF98zqXV_2lhe9lVU3Hnua5DViIgBpOQmTrqkIupEfEnngckTdavUo51Gh9R3WbRzw',
      ],
      rating: 0,
      reviewCount: 0,
      badge: null,
      inStock: true,
    },
    {
      name: 'Taif Rose Elixir',
      slug: 'taif-rose-elixir',
      description:
        'A concentrated pure attar distilled from the finest Taif roses, blended with intoxicating jasmine and warm amber. This pocket-sized elixir delivers an intense, long-lasting floral experience in a traditional oil-based format.',
      shortDescription: 'A concentrated pure attar with Taif rose and jasmine',
      categoryId: categoryMap['floral'],
      concentration: Concentration.PureAttar,
      gender: Gender.Women,
      scentFamily: ScentFamily.Floral,
      notes: 'Taif Rose, Jasmine, Amber',
      volume: 12,
      unit: 'ML',
      price: 1489,
      compareAtPrice: null,
      discountPercent: null,
      imageUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBuoqwA9EoTv5vOMs3W2NC6F4G8mAFeNLOk-JGsQWOsWapNCI9zlC6Mx2KT80FRRbH3UmQ0C9QEVnEI21yEpDEttMr89RshPU9ho0BEUgL5CCYNQOfr76e9XwFa2OMSjxNYYxLrjhfdeQhv5rZ-vgqY_jgPxu4j9czUQus5UyjUzH66erv8Xl7SjC3HOXGEUmq7qJ7Y4Q8tbC5CdCCkU80crwCGQrC5Kbv33ve1eUNq',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBuoqwA9EoTv5vOMs3W2NC6F4G8mAFeNLOk-JGsQWOsWapNCI9zlC6Mx2KT80FRRbH3UmQ0C9QEVnEI21yEpDEttMr89RshPU9ho0BEUgL5CCYNQOfr76e9XwFa2OMSjxNYYxLrjhfdeQhv5rZ-vgqY_jgPxu4j9czUQus5UyjUzH66erv8Xl7SjC3HOXGEUmq7qJ7Y4Q8tbC5CdCCkU80crwCGQrC5Kbv33ve1eUNq',
      ],
      rating: 0,
      reviewCount: 0,
      badge: null,
      inStock: true,
    },
  ];

  for (const product of products) {
    await prisma.product.create({ data: product });
  }

  console.log(`✅ Created ${categories.length} categories`);
  console.log(`✅ Created ${products.length} products`);
  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
