import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const TEMPLATES_DIR = path.join(process.cwd(), 'templates')

const EXPECTED_TEMPLATES = [
  { value: 'offer-letter', label: 'Offer Letter' },
  { value: 'joining-letter', label: 'Joining Letter' },
  { value: 'experience-letter', label: 'Experience Letter' },
  { value: 'internship-certificate', label: 'Internship Certificate' },
  { value: 'pay-slip', label: 'Pay Slip' },
  { value: 'invoice', label: 'Invoice' },
]

export async function GET() {
  const files = fs.existsSync(TEMPLATES_DIR)
    ? fs.readdirSync(TEMPLATES_DIR)
    : []

  const templates = EXPECTED_TEMPLATES.map((t) => {
    const filename = `${t.value}.docx`
    const exists = files.includes(filename)
    const fullPath = path.join(TEMPLATES_DIR, filename)
    const stat = exists ? fs.statSync(fullPath) : null

    return {
      name: filename,
      value: t.value,
      label: t.label,
      exists,
      size: stat ? `${Math.round(stat.size / 1024)} KB` : null,
      updatedAt: stat
        ? stat.mtime.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        : null,
    }
  })

  return NextResponse.json(templates)
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File
    const name = formData.get('name') as string

    if (!file || !name) {
      return NextResponse.json(
        { error: 'Missing file or name' },
        { status: 400 },
      )
    }

    if (!fs.existsSync(TEMPLATES_DIR)) {
      fs.mkdirSync(TEMPLATES_DIR, { recursive: true })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    fs.writeFileSync(path.join(TEMPLATES_DIR, name), buffer)

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { name } = await req.json()
    const filePath = path.join(TEMPLATES_DIR, name)
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath)
    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
