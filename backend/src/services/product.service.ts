import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';

export const productService = {
  async list(query: { category?: string; search?: string; gender?: string; scentFamily?: string; concentration?: string; minPrice?: string; maxPrice?: string; sort?: string }) {
    const where: Prisma.ProductWhereInput = { inStock: true };
    if (query.category) {
      where.category = { slug: query.category };
    }

    // Search perfume names, slugs, descriptions, note profiles, badges and categories.
    const search = query.search?.trim();
    if (search) {
      const contains: Prisma.StringFilter = { contains: search, mode: 'insensitive' };
      where.AND = [
        ...(where.AND ? (Array.isArray(where.AND) ? where.AND : [where.AND]) : []),
        {
          OR: [
            { name: contains },
            { slug: contains },
            { description: contains },
            { shortDescription: contains },
            { notes: contains },
            { badge: contains },
            { category: { name: contains } },
          ],
        },
      ];
    }
    if (query.gender) where.gender = query.gender as any;
    if (query.scentFamily) where.scentFamily = query.scentFamily as any;
    if (query.concentration) where.concentration = query.concentration as any;
    if (query.minPrice || query.maxPrice) {
      where.price = {};
      if (query.minPrice) where.price.gte = Number(query.minPrice);
      if (query.maxPrice) where.price.lte = Number(query.maxPrice);
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: 'desc' };
    if (query.sort === 'price-asc') orderBy = { price: 'asc' };
    if (query.sort === 'price-desc') orderBy = { price: 'desc' };
    if (query.sort === 'rating') orderBy = { rating: 'desc' };
    if (query.sort === 'newest') orderBy = { createdAt: 'desc' };

    return prisma.product.findMany({
      where,
      orderBy,
      include: { category: { select: { id: true, name: true, slug: true } } },
    });
  },

  async getBySlug(slug: string) {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: { category: { select: { id: true, name: true, slug: true } } },
    });
    if (!product) throw new AppError('Product not found', 404);
    return product;
  },
};
