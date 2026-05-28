'use client'
import { Save } from 'lucide-react'

type ProfileSettings = {
  name: string
  designation: string
  employeeId: string
  email: string
  phone: string
}

type Props = {
  profile: ProfileSettings
  onChange: (key: string, val: string) => void
  onSave: () => void
  saving: boolean
}

export default function HrProfileTab({
  profile,
  onChange,
  onSave,
  saving,
}: Props) {
  const initials = profile.name
    ? profile.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'HR'

  return (
    <div className='set-grid'>
      <div>
        <div className='set-card'>
          <div className='set-card-title'>HR profile</div>
          <div className='set-card-sub'>
            This info appears on generated documents as the signing authority —
            separate from your login account
          </div>

          <div className='set-profile-hero'>
            <div className='set-profile-av'>{initials}</div>
            <div>
              <div className='set-profile-name'>
                {profile.name || 'HR Name'}
              </div>
              <div className='set-profile-role'>
                {profile.designation || 'HR Department'}
              </div>
            </div>
          </div>

          <Field label='Full name'>
            <input
              className='set-input'
              placeholder='e.g. Khushi Sharma'
              value={profile.name}
              onChange={(e) => onChange('name', e.target.value)}
            />
          </Field>

          <div className='set-row-2'>
            <Field label='Designation'>
              <input
                className='set-input'
                placeholder='e.g. HR Manager'
                value={profile.designation}
                onChange={(e) => onChange('designation', e.target.value)}
              />
            </Field>
            <Field label='Employee ID'>
              <input
                className='set-input'
                placeholder='e.g. HR001'
                value={profile.employeeId}
                onChange={(e) => onChange('employeeId', e.target.value)}
              />
            </Field>
          </div>

          <Field label='Work email'>
            <input
              className='set-input'
              type='email'
              placeholder='hr@company.com'
              value={profile.email}
              onChange={(e) => onChange('email', e.target.value)}
            />
          </Field>

          <Field label='Phone'>
            <input
              className='set-input'
              placeholder='+91 98765 43210'
              value={profile.phone}
              onChange={(e) => onChange('phone', e.target.value)}
            />
          </Field>

          <div className='set-btn-row'>
            <button
              className='btn btn-primary'
              onClick={onSave}
              disabled={saving}
            >
              <Save size={14} /> {saving ? 'Saving...' : 'Save profile'}
            </button>
          </div>
        </div>
      </div>

      <div>
        <div className='set-card'>
          <div className='set-card-title'>What this is for</div>
          <div className='set-card-sub'>
            Understanding HR profile vs login account
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              marginTop: 4,
            }}
          >
            {[
              {
                icon: '🏢',
                title: 'On documents',
                desc: 'HR profile name and designation appear as the signing authority on all generated documents — offer letters, experience letters, etc.',
              },
              {
                icon: '🔐',
                title: 'Not your login',
                desc: 'This is separate from your login account. Your login name/email stays the same — only the HR signatory info changes here.',
              },
              {
                icon: '📄',
                title: 'Signatory vs HR profile',
                desc: 'For the document signatory (director/CEO), use Company Settings → Document Defaults. HR profile is for the HR department contact.',
              },
            ].map((item) => (
              <div
                key={item.title}
                style={{
                  display: 'flex',
                  gap: 12,
                  padding: '12px 0',
                  borderBottom: '1px solid rgba(255,255,255,0.04)',
                }}
              >
                <span style={{ fontSize: 20, flexShrink: 0 }}>{item.icon}</span>
                <div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: 'var(--text)',
                      marginBottom: 3,
                    }}
                  >
                    {item.title}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--muted)',
                      lineHeight: 1.5,
                    }}
                  >
                    {item.desc}
                  </div>
                </div>
              </div>
            ))}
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