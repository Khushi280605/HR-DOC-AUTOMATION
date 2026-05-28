'use client'
import { Save, CloudUpload } from 'lucide-react'

type CompanySettings = {
  name: string
  cin: string
  gst: string
  website: string
  email: string
  phone: string
  address1: string
  address2: string
  city: string
  pincode: string
  signatoryName: string
  signatoryDesignation: string
  place: string
  footerNote: string
}

type Props = {
  company: CompanySettings
  onChange: (key: string, val: string) => void
  onSave: () => void
  onReset: () => void
  saving: boolean
  showToast: (msg: string) => void
}

export default function CompanyTab({
  company,
  onChange,
  onSave,
  onReset,
  saving,
  showToast,
}: Props) {
  return (
    <div className='set-grid'>
      {/* LEFT */}
      <div>
        <div className='set-card'>
          <div className='set-card-title'>Company information</div>
          <div className='set-card-sub'>Appears on all generated documents</div>

          <Field label='Company name'>
            <input
              className='set-input'
              value={company.name}
              onChange={(e) => onChange('name', e.target.value)}
            />
          </Field>
          <div className='set-row-2'>
            <Field label='CIN / Reg. no.'>
              <input
                className='set-input'
                value={company.cin}
                onChange={(e) => onChange('cin', e.target.value)}
              />
            </Field>
            <Field label='GST number'>
              <input
                className='set-input'
                value={company.gst}
                onChange={(e) => onChange('gst', e.target.value)}
              />
            </Field>
          </div>
          <Field label='Website'>
            <input
              className='set-input'
              placeholder='https://yourcompany.com'
              value={company.website}
              onChange={(e) => onChange('website', e.target.value)}
            />
          </Field>
          <Field label='Company email'>
            <input
              className='set-input'
              type='email'
              placeholder='hr@company.com'
              value={company.email}
              onChange={(e) => onChange('email', e.target.value)}
            />
          </Field>
          <Field label='Phone'>
            <input
              className='set-input'
              placeholder='+91 98765 43210'
              value={company.phone}
              onChange={(e) => onChange('phone', e.target.value)}
            />
          </Field>
          <div className='set-btn-row'>
            <button className='btn btn-ghost' onClick={onReset}>
              Reset
            </button>
            <button
              className='btn btn-primary'
              onClick={onSave}
              disabled={saving}
            >
              <Save size={14} /> {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </div>

        <div className='set-card'>
          <div className='set-card-title'>Registered address</div>
          <div className='set-card-sub'>
            Used in document footers and invoices
          </div>

          <Field label='Address line 1'>
            <input
              className='set-input'
              value={company.address1}
              onChange={(e) => onChange('address1', e.target.value)}
            />
          </Field>
          <Field label='Address line 2'>
            <input
              className='set-input'
              value={company.address2}
              onChange={(e) => onChange('address2', e.target.value)}
            />
          </Field>
          <div className='set-row-2'>
            <Field label='City'>
              <input
                className='set-input'
                value={company.city}
                onChange={(e) => onChange('city', e.target.value)}
              />
            </Field>
            <Field label='PIN code'>
              <input
                className='set-input'
                value={company.pincode}
                onChange={(e) => onChange('pincode', e.target.value)}
              />
            </Field>
          </div>
          <div className='set-btn-row'>
            <button className='btn btn-ghost' onClick={onReset}>
              Reset
            </button>
            <button
              className='btn btn-primary'
              onClick={onSave}
              disabled={saving}
            >
              <Save size={14} /> {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT */}
      <div>
        <div className='set-card'>
          <div className='set-card-title'>Company logo</div>
          <div className='set-card-sub'>Shown on document letterheads</div>
          <label className='set-upload-zone'>
            <input
              type='file'
              accept='.png,.svg,.jpg,.jpeg'
              style={{ display: 'none' }}
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return
                if (file.size > 2 * 1024 * 1024) {
                  showToast('File too large. Max 2MB.')
                  return
                }
                const fd = new FormData()
                fd.append('file', file)
                fd.append('name', 'logo')
                await fetch('/api/templates', { method: 'POST', body: fd })
                showToast('Logo uploaded!')
              }}
            />
            <CloudUpload size={28} color='var(--muted)' />
            <div className='set-upload-text'>Click to upload logo</div>
            <div className='set-upload-hint'>
              PNG, SVG or JPG · max 2MB · 400×100px ideal
            </div>
          </label>
        </div>

        <div className='set-card'>
          <div className='set-card-title'>Document defaults</div>
          <div className='set-card-sub'>
            Signatory details appear on every document
          </div>

          <Field label='Signatory name'>
            <input
              className='set-input'
              placeholder='e.g. Rajesh Kumar'
              value={company.signatoryName}
              onChange={(e) => onChange('signatoryName', e.target.value)}
            />
          </Field>
          <Field label='Signatory designation'>
            <input
              className='set-input'
              placeholder='e.g. Director'
              value={company.signatoryDesignation}
              onChange={(e) => onChange('signatoryDesignation', e.target.value)}
            />
          </Field>
          <Field label='Place (for agreements)'>
            <input
              className='set-input'
              placeholder='e.g. New Delhi'
              value={company.place}
              onChange={(e) => onChange('place', e.target.value)}
            />
          </Field>
          <Field label='Document footer note'>
            <input
              className='set-input'
              placeholder='e.g. This is a system-generated document.'
              value={company.footerNote}
              onChange={(e) => onChange('footerNote', e.target.value)}
            />
          </Field>
          <div className='set-btn-row'>
            <button
              className='btn btn-primary'
              onClick={onSave}
              disabled={saving}
            >
              <Save size={14} /> {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className='set-field'>
      <label className='set-label'>{label}</label>
      {children}
    </div>
  )
}