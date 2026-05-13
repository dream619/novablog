'use client';

import { useState, useEffect } from 'react';

interface AttachmentData {
  fileName: string;
  filePath: string;
  fileSize: number;
  price: number;
  currency: string;
  description?: string;
  stripePaymentLink?: string;
  paymentChinaUrl?: string;
}

interface PostAttachmentProps {
  attachment: AttachmentData;
  slug: string;
}

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function formatPrice(price: number, currency: string): string {
  if (currency === 'CNY') return `¥${price}`;
  return `$${price}`;
}

export function PostAttachment({ attachment, slug }: PostAttachmentProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [showChinaPay, setShowChinaPay] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('paid') === '1') {
      setUnlocked(true);
      window.history.replaceState({}, '', window.location.pathname);
    }
    const local = localStorage.getItem(`paid_${slug}`);
    if (local === 'true') {
      setUnlocked(true);
    }
  }, [slug]);

  const handleChinaPayConfirm = () => {
    localStorage.setItem(`paid_${slug}`, 'true');
    setUnlocked(true);
    setShowChinaPay(false);
  };

  return (
    <div className="rounded-[var(--radius-lg)] border-2 border-accent/20 bg-surface p-6">
      <h3 className="text-heading-3 text-text-primary mb-4">📎 附件下载</h3>

      <div className="flex items-center justify-between p-4 rounded-[var(--radius-md)] bg-bg-secondary mb-4">
        <div>
          <p className="font-medium text-text-primary">{attachment.fileName}</p>
          <p className="text-sm text-text-tertiary">{formatSize(attachment.fileSize)}</p>
        </div>
        {attachment.description && (
          <p className="text-sm text-text-secondary max-w-xs text-right">
            {attachment.description}
          </p>
        )}
      </div>

      {!unlocked && (
        <div>
          <p className="text-lg font-semibold text-text-primary mb-4">
            价格：{formatPrice(attachment.price, attachment.currency)}
          </p>

          <div className="flex flex-wrap gap-3">
            {attachment.stripePaymentLink && (
              <a
                href={attachment.stripePaymentLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-6 py-2.5 rounded-[var(--radius-md)] bg-accent text-white font-medium hover:bg-accent-hover transition-colors"
              >
                境外支付（Stripe）
              </a>
            )}

            {attachment.paymentChinaUrl && (
              <button
                onClick={() => setShowChinaPay(true)}
                className="inline-flex items-center px-6 py-2.5 rounded-[var(--radius-md)] border border-surface-border text-text-primary font-medium hover:bg-surface-hover transition-colors"
              >
                国内支付
              </button>
            )}
          </div>
        </div>
      )}

      {showChinaPay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowChinaPay(false)}>
          <div className="bg-surface p-8 rounded-[var(--radius-lg)] max-w-sm w-full mx-4" onClick={e => e.stopPropagation()}>
            <h4 className="text-heading-3 text-text-primary mb-4">扫码支付</h4>
            <img
              src={attachment.paymentChinaUrl}
              alt="支付二维码"
              className="w-full aspect-square object-contain mb-4 rounded-[var(--radius-md)]"
            />
            <p className="text-sm text-text-secondary mb-4 text-center">
              支付完成后点击下方按钮解锁下载
            </p>
            <button
              onClick={handleChinaPayConfirm}
              className="w-full px-6 py-2.5 rounded-[var(--radius-md)] bg-accent text-white font-medium hover:bg-accent-hover transition-colors"
            >
              我已支付，解锁下载
            </button>
            <button
              onClick={() => setShowChinaPay(false)}
              className="w-full mt-2 px-6 py-2.5 rounded-[var(--radius-md)] text-text-tertiary hover:text-text-primary transition-colors"
            >
              取消
            </button>
          </div>
        </div>
      )}

      {unlocked && (
        <div className="p-4 rounded-[var(--radius-md)] bg-success/10 border border-success/20">
          <p className="text-sm font-medium text-success mb-3">✅ 购买成功，感谢支持！</p>
          <a
            href={attachment.filePath}
            download={attachment.fileName}
            className="inline-flex items-center px-6 py-2.5 rounded-[var(--radius-md)] bg-accent text-white font-medium hover:bg-accent-hover transition-colors"
          >
            下载 {attachment.fileName}
          </a>
        </div>
      )}
    </div>
  );
}
