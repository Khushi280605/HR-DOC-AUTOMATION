import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { User } from '@/lib/models/User'

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json()
    if (!email) return NextResponse.json({ code: 'NOT_FOUND' })

    await connectDB()
    const user = await User.findOne({ email }).select('role')

    if (!user) return NextResponse.json({ code: 'NOT_FOUND' })
    if (user.role === 'pending') return NextResponse.json({ code: 'PENDING' })
    if (user.role === 'suspended')
      return NextResponse.json({ code: 'SUSPENDED' })

    return NextResponse.json({ code: 'OK' })
  } catch (err: any) {
    console.error('[check-user]', err.message)
    return NextResponse.json({ code: 'SERVER_ERROR' }, { status: 500 })
  }
}