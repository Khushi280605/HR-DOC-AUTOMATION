import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { connectDB } from '@/lib/mongodb'
import { User } from '@/lib/models/User'
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email)
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { currentPassword, newPassword } = await req.json()

  await connectDB()
  const user = await User.findOne({ email: session.user.email })
  if (!user)
    return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const valid = await bcrypt.compare(currentPassword, user.password)
  if (!valid)
    return NextResponse.json(
      { error: 'Current password is incorrect' },
      { status: 400 },
    )

  user.password = await bcrypt.hash(newPassword, 10)
  await user.save()

  return NextResponse.json({ ok: true })
}
