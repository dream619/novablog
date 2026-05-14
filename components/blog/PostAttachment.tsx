'use client';

import { useEffect, useState } from 'react';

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
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function formatPrice(price: number, currency: string): string {
  if (currency === 'CNY') {
    return `¥${price}`;
  }

  return `$${price}`;
}

function getInitialUnlockedState(slug: string) {
  if (typeof window === 'undefined') {
    return false;
  }

  const params = new URLSearchParams(window.location.search);
  return params.get('paid') === '1' || localStorage.getItem(`paid_${slug}`) === 'true';
}

export function PostAttachment({ attachment, slug }: PostAttachmentProps) {
  const [unlocked, setUnlocked] = useState(() => getInitialUnlockedState(slug));
  const [showChinaPay, setShowChinaPay] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('paid') === '1') {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [slug]);

  const handleChinaPayConfirm = () => {
    localStorage.setItem(`paid_${slug}`, 'true');
    setUnlocked(true);
    setShowChinaPay(false);
  };

  return (
    <div className="rounded-[var(--radius-lg)] border-2 border-accent/20 bg-surface p-6">
      <h3 className="mb-4 text-heading-3 text-text-primary">附件下载</h3>

      <div className="mb-4 flex items-center justify-between rounded-[var(--radius-md)] bg-bg-secondary p-4">
        <div>
          <p className="font-medium text-text-primary">{attachment.fileName}</p>
          <p className="text-sm text-text-tertiary">{formatSize(attachment.fileSize)}</p>
        </div>
        {attachment.description && (
          <p className="max-w-xs text-right text-sm text-text-secondary">{attachment.description}</p>
        )}
      </div>

      {!unlocked && (
        <div>
          <p className="mb-4 text-lg font-semibold text-text-primary">
            价格：{formatPrice(attachment.price, attachment.currency)}
          </p>

          <div className="flex flex-wrap gap-3">
            {attachment.stripePaymentLink && (
              <a
                href={attachment.stripePaymentLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-[var(--radius-md)] bg-accent px-6 py-2.5 font-medium text-white transition-colors hover:bg-accent-hover"
              >
                海外支付（Stripe）
              </a>
            )}

            {attachment.paymentChinaUrl && (
              <button
                onClick={() => setShowChinaPay(true)}
                className="inline-flex items-center rounded-[var(--radius-md)] border border-surface-border px-6 py-2.5 font-medium text-text-primary transition-colors hover:bg-surface-hover"
              >
                国内支付
              </button>
            )}
          </div>
        </div>
      )}

      {showChinaPay && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          onClick={() => setShowChinaPay(false)}
        >
          <div
            className="mx-4 w-full max-w-sm rounded-[var(--radius-lg)] bg-surface p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <h4 className="mb-4 text-heading-3 text-text-primary">扫码支付</h4>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={attachment.paymentChinaUrl}
              alt="支付二维码"
              className="mb-4 aspect-square w-full rounded-[var(--radius-md)] object-contain"
            />
            <p className="mb-4 text-center text-sm text-text-secondary">
              支付完成后，点击下方按钮解锁下载。
            </p>
            <button
              onClick={handleChinaPayConfirm}
              className="w-full rounded-[var(--radius-md)] bg-accent px-6 py-2.5 font-medium text-white transition-colors hover:bg-accent-hover"
            >
              我已支付，解锁下载
            </button>
            <button
              onClick={() => setShowChinaPay(false)}
              className="mt-2 w-full rounded-[var(--radius-md)] px-6 py-2.5 text-text-tertiary transition-colors hover:text-text-primary"
            >
              取消
            </button>
          </div>
        </div>
      )}

      {unlocked && (
        <div className="rounded-[var(--radius-md)] border border-success/20 bg-success/10 p-4">
          <p className="mb-3 text-sm font-medium text-success">购买成功，感谢支持。</p>
          <a
            href={attachment.filePath}
            download={attachment.fileName}
            className="inline-flex items-center rounded-[var(--radius-md)] bg-accent px-6 py-2.5 font-medium text-white transition-colors hover:bg-accent-hover"
          >
            下载 {attachment.fileName}
          </a>
        </div>
      )}
    </div>
  );
}
