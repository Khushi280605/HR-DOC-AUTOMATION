import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { connectDB } from '@/lib/mongodb'
import { User } from '@/lib/models/User'

async function requireAdmin() {
  const session = await auth()
  const role = (session?.user as any)?.role
  if (!session || role !== 'admin') return null
  return session
}

export async function GET() {
  const session = await requireAdmin()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  await connectDB()
  const users = await User.find({}, '-password').sort({ createdAt: -1 })
  return NextResponse.json(users)
}

export async function PATCH(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const { id, role } = await req.json()

  if (!id) {
    return NextResponse.json({ error: 'User ID required' }, { status: 400 })
  }

  const VALID_ROLES = ['approved', 'pending', 'suspended']
  if (!VALID_ROLES.includes(role)) {
    return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
  }

  await connectDB()
  const user = await User.findByIdAndUpdate(
    id,
    { role },
    { new: true, select: '-password' },
  )

  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  return NextResponse.json(user)
}

export async function DELETE(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const { id } = await req.json()

  if (!id) {
    return NextResponse.json({ error: 'User ID required' }, { status: 400 })
  }

  await connectDB()

  const currentUserId = (session.user as any)?.id
  if (id === currentUserId) {
    return NextResponse.json(
      { error: 'Cannot delete your own account' },
      { status: 400 },
    )
  }

  const target = await User.findById(id)
  if (!target) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }
  if (target.role === 'admin') {
    return NextResponse.json(
      { error: 'Cannot delete an admin account' },
      { status: 400 },
    )
  }

  await User.findByIdAndDelete(id)
  return NextResponse.json({ ok: true })
}