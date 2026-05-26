import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { connectDB } from '@/lib/mongodb'
import { User } from '@/lib/models/User'

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json()
    if (!name || !email || !password)
      return NextResponse.json(
        { error: 'All fields required' },
        { status: 400 },
      )

    await connectDB()

    const existing = await User.findOne({ email })
    if (existing)
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 400 },
      )

    const userCount = await User.countDocuments()
    const role = userCount === 0 ? 'admin' : 'pending'

    const hashed = await bcrypt.hash(password, 10)
    await User.create({ name, email, password: hashed, role })

    return NextResponse.json({
      message:
        role === 'admin'
          ? 'Admin account created. You can now log in.'
          : 'Registration successful. Wait for admin approval.',
      role,
    })
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
