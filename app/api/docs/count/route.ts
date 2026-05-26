import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { DocLog } from '@/lib/models/DocLog'

export async function GET() {
  await connectDB()
  const total = await DocLog.countDocuments()
  const recent = await DocLog.find().sort({ generatedAt: -1 }).limit(10)
  return NextResponse.json({ total, recent })
}

export async function POST(req: NextRequest) {
  await connectDB()
  const body = await req.json()
  await DocLog.create(body)
  return NextResponse.json({ ok: true })
}
export async function DELETE() {
  try {
    await connectDB()
    await DocLog.deleteMany({})
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 })
  }
}
