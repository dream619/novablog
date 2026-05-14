'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const result = await signIn('credentials', {
      username: (form.elements.namedItem('username') as HTMLInputElement).value,
      password: (form.elements.namedItem('password') as HTMLInputElement).value,
      redirect: false,
    });

    if (result?.error) {
      setError('用户名或密码错误');
      return;
    }

    router.push('/admin/posts');
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="glass-panel w-full max-w-sm overflow-hidden rounded-[var(--radius-lg)] p-8"
      >
        <h1 className="mb-6 text-heading-2 text-text-primary">管理员登录</h1>

        {error && (
          <p className="mb-4 rounded-full bg-error/10 p-3 text-sm text-error">{error}</p>
        )}

        <div className="mb-4">
          <label className="mb-1 block text-sm text-text-secondary">用户名</label>
          <input
            name="username"
            required
            className="w-full rounded-[var(--radius-sm)] border border-surface-border bg-white/80 px-3 py-2 text-sm text-[#172126] backdrop-blur-md transition focus:border-accent/40 focus:outline-none focus:ring-2 focus:ring-accent/10 dark:bg-white/10 dark:text-[#edf2ef]"
          />
        </div>

        <div className="mb-6">
          <label className="mb-1 block text-sm text-text-secondary">密码</label>
          <input
            name="password"
            type="password"
            required
            className="w-full rounded-[var(--radius-sm)] border border-surface-border bg-white/80 px-3 py-2 text-sm text-[#172126] backdrop-blur-md transition focus:border-accent/40 focus:outline-none focus:ring-2 focus:ring-accent/10 dark:bg-white/10 dark:text-[#edf2ef]"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-white transition hover:bg-accent-hover"
        >
          登录
        </button>
      </form>
    </div>
  );
}
