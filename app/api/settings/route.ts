import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { Settings } from '@/lib/models/Settings'

export async function GET() {
  try {
    await connectDB()
    const doc = (await Settings.findOne().lean()) as any

    if (!doc) return NextResponse.json({})

    return NextResponse.json({
      company: doc.company ?? {},
      profile: doc.profile ?? {},
      smtp: doc.smtp ?? {},
      notifications: doc.notifications ?? {},
    })
  } catch {
    return NextResponse.json({}, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const body = await req.json()
    const existing = await Settings.findOne()

    if (existing) {
      for (const section of ['company', 'profile', 'smtp', 'notifications']) {
        if (body[section]) {
          existing[section] = {
            ...(existing[section]?.toObject?.() ?? {}),
            ...body[section],
          }
          existing.markModified(section)
        }
      }
      await existing.save()
    } else {
      await Settings.create(body)
    }

    return NextResponse.json({ ok: true })
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message ?? 'Failed to save' },
      { status: 500 },
    )
  }
}
