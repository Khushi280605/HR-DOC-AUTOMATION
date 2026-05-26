import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { User } from '@/lib/models/User'

export async function GET() {
  await connectDB()
  const users = await User.find({}, '-password').sort({ createdAt: -1 })
  return NextResponse.json(users)
}

export async function PATCH(req: NextRequest) {
  await connectDB()
  const { id, role } = await req.json()
  await User.findByIdAndUpdate(id, { role })
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  await connectDB()
  const { id } = await req.json()
  await User.findByIdAndDelete(id)
  return NextResponse.json({ ok: true })
}
