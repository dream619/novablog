import bcrypt from 'bcryptjs';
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
        const inputPassword = String(credentials?.password || '');
        const inputUsername = String(credentials?.username || '');

        if (!username || !passwordHash || inputUsername !== username) {
          return null;
        }

        const isBcryptHash = passwordHash.startsWith('$2');
        const isValidPassword = isBcryptHash
          ? await bcrypt.compare(inputPassword, passwordHash)
          : inputPassword === passwordHash;

        if (!isValidPassword) {
          return null;
        }

        return { id: '1', name: username };
      },
    }),
  ],
  pages: {
    signIn: '/admin/login',
  },
});
