import 'dotenv/config';
import { prisma } from '../src/config/prisma';
import { catalogSeedProducts } from './catalog-data';

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data. Payments/webhooks are removed first so FKs stay valid.
  await prisma.webhookEvent.deleteMany();
  await prisma.payment.deleteMany();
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

  const products = catalogSeedProducts.map(({ categorySlug, ...product }) => ({
    ...product,
    categoryId: categoryMap[categorySlug],
  }));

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
