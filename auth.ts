import NextAuth, { CredentialsSignin } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import Google from 'next-auth/providers/google'
import GitHub from 'next-auth/providers/github'
import bcrypt from 'bcryptjs'
import { connectDB } from '@/lib/mongodb'
import { User } from '@/lib/models/User'

// Custom error classes — NextAuth v5 preserves the `code` field
class UserNotFoundError extends CredentialsSignin {
  code = 'NOT_FOUND'
}
class WrongPasswordError extends CredentialsSignin {
  code = 'WRONG_PASSWORD'
}
class PendingError extends CredentialsSignin {
  code = 'PENDING'
}
class SuspendedError extends CredentialsSignin {
  code = 'SUSPENDED'
}

const providers: any[] = [
  Credentials({
    credentials: {
      email: { label: 'Email', type: 'email' },
      password: { label: 'Password', type: 'password' },
    },
    async authorize(credentials) {
      await connectDB()
      const user = await User.findOne({ email: credentials?.email })
      console.log('User found:', user) // Debugging log

      if (!user) throw new UserNotFoundError()
      if (user.role === 'pending') throw new PendingError()
      if (user.role === 'suspended') throw new SuspendedError()

      const valid = await bcrypt.compare(
        credentials?.password as string,
        user.password,
      )
      if (!valid) throw new WrongPasswordError()

      return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      }
    },
  }),
]

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  )
}

if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  providers.push(
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    }),
  )
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  providers,
  pages: { signIn: '/login' },
  session: { strategy: 'jwt' },
  secret: process.env.AUTH_SECRET,
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.role = (user as any).role
      return token
    },
    async session({ session, token }) {
      if (session.user) (session.user as any).role = token.role
      return session
    },
  },
})