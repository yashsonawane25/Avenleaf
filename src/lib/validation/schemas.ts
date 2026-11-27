import { z } from 'zod';

export const cartMutationSchema = z
  .object({
    bookId: z.uuid().optional(),
    bundleId: z.uuid().optional(),
  })
  .refine((value) => Boolean(value.bookId) !== Boolean(value.bundleId), {
    error: 'Specify exactly one bookId or bundleId.',
  });

export const couponValidateSchema = z.object({
  code: z.string().trim().min(2).max(40),
  subtotalMinor: z.number().int().min(0),
});

export const checkoutCreateSchema = z.object({
  couponCode: z.string().trim().max(40).optional(),
  idempotencyKey: z.string().trim().min(8).max(120),
  mode: z.enum(['test']).default('test'),
});

export const wishlistToggleSchema = z.object({
  bookId: z.uuid(),
});

export const reviewUpsertSchema = z.object({
  bookId: z.uuid(),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  body: z.string().trim().min(10).max(2000),
});

export const readerProgressSchema = z.object({
  currentPage: z.number().int().min(1).max(10000),
  totalPages: z.number().int().min(1).max(10000).optional(),
  theme: z.enum(['paper', 'sepia', 'night']).optional(),
  zoom: z.number().min(0.5).max(3).optional(),
});

export const bookmarkSchema = z.object({
  pageNumber: z.number().int().min(1).max(10000),
  label: z.string().trim().max(80).optional(),
});

export const readingNoteSchema = z.object({
  pageNumber: z.number().int().min(1).max(10000),
  noteText: z.string().trim().min(1).max(4000),
});

export const newsletterSchema = z.object({
  email: z.email().max(320),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().max(320),
  subject: z.string().trim().min(3).max(180),
  message: z.string().trim().min(10).max(4000),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  marketingOptIn: z.boolean().optional(),
});

export const adminBookSchema = z.object({
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/)
    .min(2)
    .max(120),
  title: z.string().trim().min(2).max(180),
  subtitle: z.string().trim().max(240).nullable().optional(),
  authorId: z.uuid().nullable().optional(),
  categoryId: z.uuid().nullable().optional(),
  shortDescription: z.string().trim().min(10).max(600),
  fullDescription: z.string().trim().min(10).max(8000),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced', 'all']).default('all'),
  pageCount: z.number().int().min(1).max(5000),
  priceMinor: z.number().int().min(0).max(10000000),
  compareAtMinor: z.number().int().min(0).max(10000000).nullable().optional(),
  coverHex: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default('#0B3D25'),
  spineHex: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default('#072918'),
  endpaperHex: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default('#DDE8D5'),
  isFeaturedOrbit: z.boolean().default(false),
  orbitOrder: z.number().int().min(1).max(999).default(99),
  isNewRelease: z.boolean().default(false),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
});

export const adminBlogPostSchema = z.object({
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/)
    .min(2)
    .max(140),
  title: z.string().trim().min(3).max(180),
  excerpt: z.string().trim().min(10).max(500),
  contentMarkdown: z.string().trim().min(20).max(50000),
  categoryId: z.uuid().nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  status: z.enum(['draft', 'published', 'scheduled', 'archived']).default('draft'),
});

export const adminCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .transform((s) => s.toUpperCase()),
  description: z.string().trim().max(300).optional(),
  discountType: z.enum(['percent', 'fixed_minor']),
  discountValue: z.number().int().min(1),
  minOrderMinor: z.number().int().min(0).default(0),
  maxUses: z.number().int().min(1).nullable().optional(),
  perUserLimit: z.number().int().min(1).default(1),
  isActive: z.boolean().default(true),
});

export const adminPolicySchema = z.object({
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(2).max(140),
  contentMarkdown: z.string().trim().min(10).max(40000),
  version: z.string().trim().min(1).max(20).default('1.0'),
  isPublished: z.boolean().default(true),
});

export const adminSettingSchema = z.object({
  key: z
    .string()
    .trim()
    .regex(/^[a-z0-9_]+$/),
  value: z.record(z.string(), z.unknown()),
  isPublic: z.boolean().default(false),
});
