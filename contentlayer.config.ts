import { defineDocumentType, makeSource } from 'contentlayer2/source-files';
import rehypePrettyCode from 'rehype-pretty-code';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';

export const Post = defineDocumentType(() => ({
  name: 'Post',
  filePathPattern: `blog/**/*.mdx`,
  contentType: 'mdx',
  fields: {
    slug: { type: 'string', required: true },
    title: { type: 'string', required: true },
    summary: { type: 'string', required: true },
    date: { type: 'date', required: true },
    tags: { type: 'list', of: { type: 'string' }, default: [] },
    published: { type: 'boolean', default: false },
    featured: { type: 'boolean', default: false },
    coverImage: { type: 'string' },
    attachment_fileName: { type: 'string' },
    attachment_filePath: { type: 'string' },
    attachment_fileSize: { type: 'number' },
    attachment_price: { type: 'number' },
    attachment_currency: { type: 'string', default: 'CNY' },
    attachment_description: { type: 'string' },
    attachment_stripePriceId: { type: 'string' },
    attachment_stripePaymentLink: { type: 'string' },
    attachment_paymentChinaUrl: { type: 'string' },
  },
  computedFields: {
    readingTime: {
      type: 'number',
      resolve: (doc) => Math.ceil((doc.body.raw?.split(/\s+/).length ?? 0) / 200),
    },
  },
}));

export const Page = defineDocumentType(() => ({
  name: 'Page',
  filePathPattern: `pages/**/*.mdx`,
  contentType: 'mdx',
  fields: {
    title: { type: 'string', required: true },
  },
}));

export default makeSource({
  disableImportAliasWarning: true,
  contentDirPath: 'content',
  documentTypes: [Post, Page],
  mdx: {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      rehypeSlug,
      [rehypePrettyCode, { theme: 'github-dark-default' }],
    ],
  },
});
