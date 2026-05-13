'use client';

import { signIn } from 'next-auth/react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const result = await signIn('credentials', {
      username: (form.elements.namedItem('username') as HTMLInputElement).value,
      password: (form.elements.namedItem('password') as HTMLInputElement).value,
      redirect: false,
    });

    if (result?.error) {
      setError('用户名或密码错误');
    } else {
      router.push('/admin/posts');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-secondary">
      <form onSubmit={handleSubmit} className="w-full max-w-sm p-8 rounded-[var(--radius-lg)] bg-surface border border-surface-border">
        <h1 className="text-heading-2 text-text-primary mb-6">管理员登录</h1>

        {error && (
          <p className="mb-4 p-3 rounded-[var(--radius-sm)] bg-error/10 text-error text-sm">{error}</p>
        )}

        <div className="mb-4">
          <label className="block text-sm text-text-secondary mb-1">用户名</label>
          <input name="username" required className="w-full px-3 py-2 rounded-[var(--radius-sm)] border border-surface-border bg-bg-primary text-text-primary" />
        </div>

        <div className="mb-6">
          <label className="block text-sm text-text-secondary mb-1">密码</label>
          <input name="password" type="password" required className="w-full px-3 py-2 rounded-[var(--radius-sm)] border border-surface-border bg-bg-primary text-text-primary" />
        </div>

        <button type="submit" className="w-full px-6 py-2.5 rounded-[var(--radius-md)] bg-accent text-white font-medium hover:bg-accent-hover">
          登录
        </button>
      </form>
    </div>
  );
}
