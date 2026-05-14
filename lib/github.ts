const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_REPO = process.env.GITHUB_REPO;
const GITHUB_BRANCH = process.env.GITHUB_BRANCH || 'main';

interface PostData {
  slug: string;
  title: string;
  summary: string;
  bodyMdx: string;
  tags: string[];
  published: boolean;
  featured: boolean;
  coverImage?: string;
  date: string;
  attachmentFileName?: string;
  attachmentFilePath?: string;
  attachmentFileSize?: number;
  attachmentPrice?: number;
  attachmentCurrency?: string;
  attachmentDescription?: string;
  attachmentStripePaymentLink?: string;
  attachmentPaymentChinaUrl?: string;
}

function buildFrontmatter(post: PostData): string {
  const fields: string[] = [
    `slug: ${post.slug}`,
    `title: ${post.title}`,
    `summary: ${post.summary}`,
    `date: ${post.date}`,
    `tags: [${post.tags.join(', ')}]`,
    `published: ${post.published}`,
    `featured: ${post.featured}`,
  ];
  if (post.coverImage) fields.push(`coverImage: ${post.coverImage}`);
  if (post.attachmentFileName) {
    fields.push(`attachment_fileName: ${post.attachmentFileName}`);
    fields.push(`attachment_filePath: ${post.attachmentFilePath}`);
    if (post.attachmentFileSize) fields.push(`attachment_fileSize: ${post.attachmentFileSize}`);
    if (post.attachmentPrice) fields.push(`attachment_price: ${post.attachmentPrice}`);
    fields.push(`attachment_currency: ${post.attachmentCurrency || 'CNY'}`);
    if (post.attachmentDescription) fields.push(`attachment_description: ${post.attachmentDescription}`);
    if (post.attachmentStripePaymentLink) fields.push(`attachment_stripePaymentLink: ${post.attachmentStripePaymentLink}`);
    if (post.attachmentPaymentChinaUrl) fields.push(`attachment_paymentChinaUrl: ${post.attachmentPaymentChinaUrl}`);
  }
  return `---\n${fields.join('\n')}\n---\n\n`;
}

export async function syncPostToMdx(post: PostData): Promise<boolean> {
  if (!GITHUB_TOKEN || !GITHUB_REPO) {
    console.warn('GitHub sync skipped: missing GITHUB_TOKEN or GITHUB_REPO');
    return false;
  }

  const mdxContent = buildFrontmatter(post) + post.bodyMdx;
  const path = `content/blog/${post.slug}.mdx`;
  const message = `docs: update ${post.slug}.mdx via admin`;

  try {
    const getRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${path}`, {
      headers: { Authorization: `Bearer ${GITHUB_TOKEN}` },
    });
    const existingSha = getRes.ok ? (await getRes.json()).sha : undefined;

    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${path}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        content: Buffer.from(mdxContent).toString('base64'),
        sha: existingSha,
        branch: GITHUB_BRANCH,
      }),
    });

    return res.ok;
  } catch (err) {
    console.error('GitHub sync failed:', err);
    return false;
  }
}

export async function deletePostMdx(slug: string): Promise<boolean> {
  if (!GITHUB_TOKEN || !GITHUB_REPO) return false;
  const path = `content/blog/${slug}.mdx`;

  try {
    const getRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${path}`, {
      headers: { Authorization: `Bearer ${GITHUB_TOKEN}` },
    });
    if (!getRes.ok) return true;
    const { sha } = await getRes.json();
    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${path}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: `docs: delete ${slug}.mdx via admin`,
        sha,
        branch: GITHUB_BRANCH,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
