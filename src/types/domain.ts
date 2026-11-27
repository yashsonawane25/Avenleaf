import type { Database } from '@/types/database';

type AuthorRow = Database['public']['Tables']['authors']['Row'];
export type CategoryRow = Database['public']['Tables']['categories']['Row'];
export type MerchantPolicyRow = Database['public']['Tables']['merchant_policies']['Row'];

export interface TocChapter {
  chapter: string;
  pages: string;
}

export interface BookSummary {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  shortDescription: string;
  difficulty: Database['public']['Enums']['difficulty_level'];
  pageCount: number;
  language: string;
  fileFormat: string;
  currency: string;
  priceMinor: number;
  compareAtMinor: number | null;
  coverImagePath: string | null;
  coverHex: string;
  spineHex: string;
  endpaperHex: string;
  baseTiltDeg: number;
  isFeaturedOrbit: boolean;
  orbitOrder: number;
  isNewRelease: boolean;
  author: Pick<AuthorRow, 'id' | 'name' | 'slug' | 'role_title'> | null;
  category: Pick<CategoryRow, 'id' | 'name' | 'slug'> | null;
}

export interface BookDetail extends BookSummary {
  fullDescription: string;
  learningOutcomes: string[];
  tableOfContents: TocChapter[];
  isbn: string | null;
  licenseTerms: string;
  seoTitle: string | null;
  seoDescription: string | null;
  seoKeywords: string[];
  publishedAt: string | null;
  preview: {
    excerptMarkdown: string | null;
    pageCount: number;
    storagePath: string | null;
  } | null;
  currentVersion: {
    id: string;
    versionLabel: string;
    changelog: string | null;
    publishedAt: string;
  } | null;
}

export interface CommerceMode {
  salesEnabled: boolean;
  paymentAdapter: 'test' | 'razorpay';
  emailAdapter: 'test' | 'gmail';
  notice: string;
}
