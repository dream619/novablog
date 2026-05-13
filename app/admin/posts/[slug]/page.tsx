import { getPost, getAllPostSlugs } from '@/lib/content';
import { notFound } from 'next/navigation';

export async function generateStaticParams() {
  return getAllPostSlugs();
}

export default async function AdminPostEditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <div className="max-w-2xl">
      <h1 className="text-heading-2 text-text-primary mb-6">编辑文章</h1>

      <div className="space-y-4">
        <Field label="Slug" value={post.slug} />
        <Field label="标题" value={post.title} />
        <Field label="摘要" value={post.summary} />
        <Field label="发布日期" value={new Date(post.date).toLocaleDateString('zh-CN')} />
        <Field label="标签" value={post.tags?.join(', ') || '—'} />
        <Field label="状态" value={post.published ? '已发布' : '草稿'} />

        <div className="pt-4 border-t border-surface-border">
          <h3 className="text-sm font-semibold text-text-primary mb-2">附件信息</h3>
          {post.attachment ? (
            <div className="space-y-2">
              <Field label="文件名" value={post.attachment.fileName} />
              <Field label="价格" value={`${post.attachment.currency === 'CNY' ? '¥' : '$'}${post.attachment.price}`} />
              <Field label="描述" value={post.attachment.description || '—'} />
              <Field label="Stripe" value={post.attachment.stripePaymentLink ? '已配置' : '未配置'} />
              <Field label="国内支付" value={post.attachment.paymentChinaUrl ? '已配置' : '未配置'} />
            </div>
          ) : (
            <p className="text-sm text-text-tertiary">本文章无附件</p>
          )}
        </div>

        <div className="pt-4 border-t border-surface-border">
          <p className="text-sm text-text-tertiary">
            💡 修改文章内容请编辑 <code className="px-1 py-0.5 rounded bg-bg-secondary text-xs">content/blog/{post.slug}.mdx</code> 文件后重新部署。
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="block text-sm text-text-tertiary mb-1">{label}</label>
      <p className="px-3 py-2 rounded-[var(--radius-sm)] bg-bg-secondary text-text-primary text-sm">{value}</p>
    </div>
  );
}
