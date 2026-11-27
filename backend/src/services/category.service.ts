import { prisma } from '../config/prisma';

export const categoryService = {
  async list() {
    return prisma.category.findMany({ orderBy: { name: 'asc' } });
  },
};
