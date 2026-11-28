import 'dotenv/config';
import { prisma } from '../src/config/prisma';
import { catalogSeedProducts } from './catalog-data';

/**
 * Non-destructive catalog update. Use this on an existing database: it upserts
 * the seven house fragrances by slug and leaves users, orders, and other
 * products untouched.
 */
async function main() {
  console.log('🌱 Syncing house fragrances...');

  const categorySlugs = Array.from(new Set(catalogSeedProducts.map((p) => p.categorySlug)));
  const categories = await prisma.category.findMany({
    where: { slug: { in: categorySlugs } },
  });
  const categoryMap = new Map(categories.map((category) => [category.slug, category.id]));

  let synced = 0;
  for (const product of catalogSeedProducts) {
    const categoryId = categoryMap.get(product.categorySlug);
    if (!categoryId) {
      throw new Error(
        `Missing category "${product.categorySlug}". Run "npm run prisma:seed" first or create this category manually.`
      );
    }

    const { categorySlug, ...data } = product;
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: { ...data, categoryId },
      create: { ...data, categoryId },
    });
    console.log(`  ✓ ${product.name} (${product.slug}) — ₹${product.price}`);
    synced += 1;
  }

  console.log(`✅ Synced ${synced} fragrances without deleting existing data.`);
}

main()
  .catch((error) => {
    console.error('❌ Fragrance sync failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
