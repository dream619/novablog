import * as schema from './schema';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { ulid } from 'ulid';

import { defaultPosts, defaultSettings } from './seed';

let _db: ReturnType<typeof drizzle> | null = null;

const CREATE_SETTINGS = `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`;
const CREATE_POSTS = `CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  body_mdx TEXT NOT NULL DEFAULT '',
  tags TEXT NOT NULL DEFAULT '[]',
  published INTEGER NOT NULL DEFAULT 0,
  featured INTEGER NOT NULL DEFAULT 0,
  cover_image TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  attachment_file_name TEXT,
  attachment_file_path TEXT,
  attachment_file_size INTEGER,
  attachment_price REAL,
  attachment_currency TEXT DEFAULT 'CNY',
  attachment_description TEXT,
  attachment_stripe_link TEXT,
  attachment_china_qr TEXT,
  view_count INTEGER NOT NULL DEFAULT 0
)`;
const CREATE_PAGE_VIEWS = `CREATE TABLE IF NOT EXISTS page_views (
  id TEXT PRIMARY KEY,
  visitor_id TEXT NOT NULL,
  path TEXT NOT NULL,
  page_type TEXT NOT NULL,
  post_slug TEXT,
  post_title TEXT,
  referer TEXT,
  user_agent TEXT,
  ip_hash TEXT,
  viewed_at TEXT NOT NULL,
  viewed_date TEXT NOT NULL,
  viewed_hour INTEGER NOT NULL
)`;
const CREATE_PAGE_VIEWS_DATE_INDEX = `CREATE INDEX IF NOT EXISTS idx_page_views_viewed_date ON page_views(viewed_date)`;
const CREATE_PAGE_VIEWS_PATH_INDEX = `CREATE INDEX IF NOT EXISTS idx_page_views_path ON page_views(path)`;
const CREATE_PAGE_VIEWS_POST_SLUG_INDEX = `CREATE INDEX IF NOT EXISTS idx_page_views_post_slug ON page_views(post_slug)`;
const CREATE_POSTS_VIEW_COUNT_INDEX = `CREATE INDEX IF NOT EXISTS idx_posts_view_count ON posts(view_count)`;

export function getDb() {
  if (!_db) {
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const dbPath = path.join(dataDir, 'blog.db');
    const sqlite = new Database(dbPath);
    sqlite.pragma('journal_mode = WAL');
    sqlite.exec(CREATE_SETTINGS);
    sqlite.exec(CREATE_POSTS);
    sqlite.exec(CREATE_PAGE_VIEWS);
    ensureColumn(sqlite, 'posts', 'view_count', 'ALTER TABLE posts ADD COLUMN view_count INTEGER NOT NULL DEFAULT 0');
    sqlite.exec(CREATE_PAGE_VIEWS_DATE_INDEX);
    sqlite.exec(CREATE_PAGE_VIEWS_PATH_INDEX);
    sqlite.exec(CREATE_PAGE_VIEWS_POST_SLUG_INDEX);
    sqlite.exec(CREATE_POSTS_VIEW_COUNT_INDEX);
    seedDefaults(sqlite);
    _db = drizzle(sqlite, { schema });
  }
  return _db;
}

export { schema };

function seedDefaults(sqlite: Database.Database) {
  for (const [key, value] of Object.entries(defaultSettings)) {
    sqlite
      .prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)')
      .run(key, value);
  }

  const publishedCount = sqlite
    .prepare('SELECT COUNT(*) as count FROM posts WHERE published = 1')
    .get() as { count: number };

  if (publishedCount.count > 0) {
    return;
  }

  const insert = sqlite.prepare(`
    INSERT OR IGNORE INTO posts (
      id, slug, title, summary, body_mdx, tags, published, featured, cover_image,
      created_at, updated_at, attachment_file_name, attachment_file_path,
      attachment_file_size, attachment_price, attachment_currency,
      attachment_description, attachment_stripe_link, attachment_china_qr
    ) VALUES (
      @id, @slug, @title, @summary, @bodyMdx, @tags, @published, @featured, @coverImage,
      @createdAt, @updatedAt, @attachmentFileName, @attachmentFilePath,
      @attachmentFileSize, @attachmentPrice, @attachmentCurrency,
      @attachmentDescription, @attachmentStripeLink, @attachmentChinaQr
    )
  `);

  const now = new Date().toISOString();
  for (const post of defaultPosts) {
    insert.run({
      id: ulid(),
      createdAt: now,
      updatedAt: now,
      ...post,
    });
  }
}

function ensureColumn(sqlite: Database.Database, tableName: string, columnName: string, alterSql: string) {
  const columns = sqlite.prepare(`PRAGMA table_info(${tableName})`).all() as Array<{ name: string }>;
  const exists = columns.some((column) => column.name === columnName);

  if (!exists) {
    sqlite.exec(alterSql);
  }
}
