import { allPosts, allPages } from 'contentlayer2/generated';
import type { Post } from 'contentlayer2/generated';

export interface PostWithAttachment extends Post {
  attachment?: {
    fileName: string;
    filePath: string;
    fileSize: number;
    price: number;
    currency: string;
    description?: string;
    stripePaymentLink?: string;
    paymentChinaUrl?: string;
  };
}

function normalizePost(post: Post): PostWithAttachment {
  return {
    ...post,
    attachment: (post as any).attachment_fileName
      ? {
          fileName: (post as any).attachment_fileName,
          filePath: (post as any).attachment_filePath,
          fileSize: (post as any).attachment_fileSize,
          price: (post as any).attachment_price,
          currency: (post as any).attachment_currency || 'CNY',
          description: (post as any).attachment_description,
          stripePaymentLink: (post as any).attachment_stripePaymentLink,
          paymentChinaUrl: (post as any).attachment_paymentChinaUrl,
        }
      : undefined,
  };
}

export function getPublishedPosts(): PostWithAttachment[] {
  return allPosts
    .filter((p) => p.published)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .map(normalizePost);
}

export function getHomeData() {
  const all = getPublishedPosts();
  return {
    featured: all.filter((p) => p.featured),
    recent: all.slice(0, 6),
  };
}

export function getPaginatedPosts(page = 1, pageSize = 10) {
  const all = getPublishedPosts();
  return {
    posts: all.slice((page - 1) * pageSize, page * pageSize),
    total: all.length,
    totalPages: Math.ceil(all.length / pageSize),
  };
}

export function getPost(slug: string): PostWithAttachment | null {
  const post = allPosts.find((p) => p.slug === slug && p.published);
  return post ? normalizePost(post) : null;
}

export function getPage(slug: string) {
  return allPages.find((p) => p._raw.flattenedPath === `pages/${slug}`) ?? null;
}

export function getAllPostSlugs() {
  return allPosts.filter((p) => p.published).map((p) => ({ slug: p.slug }));
}
