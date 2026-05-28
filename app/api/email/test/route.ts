import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

export async function POST(req: NextRequest) {
  try {
    const { smtp, to } = await req.json()

    if (!smtp?.host || !smtp?.user || !smtp?.pass) {
      return NextResponse.json(
        { error: 'SMTP config incomplete' },
        { status: 400 },
      )
    }

    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: Number(smtp.port) || 587,
      secure: smtp.port === '465',
      auth: { user: smtp.user, pass: smtp.pass },
    })

    await transporter.sendMail({
      from: smtp.user,
      to: to || smtp.user,
      subject: '✅ AntDocs — SMTP test successful',
      text: 'Your SMTP configuration is working correctly. You can now send documents to employees.',
    })

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
