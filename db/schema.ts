import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});

export const posts = sqliteTable('posts', {
  id: text('id').primaryKey(),
  slug: text('slug').unique().notNull(),
  title: text('title').notNull(),
  summary: text('summary').notNull().default(''),
  bodyMdx: text('body_mdx').notNull().default(''),
  tags: text('tags').notNull().default('[]'),
  published: integer('published').notNull().default(0),
  featured: integer('featured').notNull().default(0),
  coverImage: text('cover_image'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  attachmentFileName: text('attachment_file_name'),
  attachmentFilePath: text('attachment_file_path'),
  attachmentFileSize: integer('attachment_file_size'),
  attachmentPrice: real('attachment_price'),
  attachmentCurrency: text('attachment_currency').default('CNY'),
  attachmentDescription: text('attachment_description'),
  attachmentStripeLink: text('attachment_stripe_link'),
  attachmentChinaQr: text('attachment_china_qr'),
  viewCount: integer('view_count').notNull().default(0),
});

export const pageViews = sqliteTable('page_views', {
  id: text('id').primaryKey(),
  visitorId: text('visitor_id').notNull(),
  path: text('path').notNull(),
  pageType: text('page_type').notNull(),
  postSlug: text('post_slug'),
  postTitle: text('post_title'),
  referer: text('referer'),
  userAgent: text('user_agent'),
  ipHash: text('ip_hash'),
  viewedAt: text('viewed_at').notNull(),
  viewedDate: text('viewed_date').notNull(),
  viewedHour: integer('viewed_hour').notNull(),
});
