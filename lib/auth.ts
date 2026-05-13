import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        username: { label: '用户名', type: 'text' },
        password: { label: '密码', type: 'password' },
      },
      async authorize(credentials) {
        const username = process.env.AUTH_ADMIN_USERNAME;
        const passwordHash = process.env.AUTH_ADMIN_PASSWORD_HASH;
        if (credentials?.username === username && credentials?.password === passwordHash) {
          return { id: '1', name: username as string };
        }
        return null;
      },
    }),
  ],
  pages: {
    signIn: '/admin/login',
  },
});
