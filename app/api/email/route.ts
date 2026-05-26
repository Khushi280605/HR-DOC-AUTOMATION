import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import { connectDB } from '@/lib/mongodb'
import { Settings } from '@/lib/models/Settings'

async function getSmtpAndCompany() {
  await connectDB()
  const doc = (await Settings.findOne().lean()) as any
  const smtp = doc?.smtp ?? {}
  const company = doc?.company ?? {}
  return { smtp, company }
}

export async function POST(req: NextRequest) {
  try {
    const { to, toName, subject, body, pdfBase64, fileName } = await req.json()

    const { smtp, company } = await getSmtpAndCompany()

    if (!smtp?.host || !smtp?.user || !smtp?.pass) {
      return NextResponse.json(
        { error: 'SMTP not configured. Go to Settings → Email to set it up.' },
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
      from: `"${company.name || 'HR Team'}" <${smtp.user}>`,
      to: `"${toName}" <${to}>`,
      subject: subject || `Document from ${company.name}`,
      text: body,
      attachments: pdfBase64
        ? [
            {
              filename: fileName || 'document.pdf',
              content: Buffer.from(pdfBase64, 'base64'),
              contentType: fileName?.endsWith('.docx')
                ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
                : 'application/pdf',
            },
          ]
        : [],
    })

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('Email error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
