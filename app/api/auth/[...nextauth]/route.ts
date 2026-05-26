// app/api/auth/[...nextauth]/route.ts
// This works with next-auth v5 (auth.js)
import { handlers } from '@/auth'
export const { GET, POST } = handlers
