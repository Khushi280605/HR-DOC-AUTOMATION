'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  Building2,
  User,
  Save,
  Upload,
  Trash2,
  CloudUpload,
  Mail,
} from 'lucide-react'

type Tab = 'company' | 'profile'

type SettingsData = {
  company: Record<string, string>
  profile: Record<string, string>
  smtp: Record<string, string>
  notifications: Record<string, boolean>
}

type TemplateInfo = {
  value: string
  name: string
  exists: boolean
  updatedAt?: string
  size?: string
}

const EMPTY_SETTINGS: SettingsData = {
  company: {
    name: '',
    cin: '',
    gst: '',
    website: '',
    email: '',
    phone: '',
    address1: '',
    address2: '',
    city: '',
    pincode: '',
    signatoryName: '',
    signatoryDesignation: '',
    place: '',
    footerNote: '',
  },
  profile: { name: '', designation: '', employeeId: '', email: '', phone: '' },
  smtp: { host: '', port: '587', user: '', pass: '' },
  notifications: {},
}

function SettingsInner() {
  const searchParams = useSearchParams()
  const [tab, setTab] = useState<Tab>(
    (searchParams.get('tab') as Tab) ?? 'company',
  )
  const [settings, setSettings] = useState<SettingsData>(EMPTY_SETTINGS)
  const [templates, setTemplates] = useState<TemplateInfo[]>([])
  const [toast, setToast] = useState('')
  const [saving, setSaving] = useState(false)
  const [testingSmtp, setTestingSmtp] = useState(false)
  const [loaded, setLoaded] = useState(false)

  // Password change state
  const [currentPass, setCurrentPass] = useState('')
  const [newPass, setNewPass] = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [passError, setPassError] = useState('')
  const [passLoading, setPassLoading] = useState(false)

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => {
        setSettings({
          company: { ...EMPTY_SETTINGS.company, ...(data.company ?? {}) },
          profile: { ...EMPTY_SETTINGS.profile, ...(data.profile ?? {}) },
          smtp: { ...EMPTY_SETTINGS.smtp, ...(data.smtp ?? {}) },
          notifications: data.notifications ?? {},
        })
        setLoaded(true)
      })
      .catch(() => setLoaded(true))

    fetch('/api/templates')
      .then((r) => r.json())
      .then(setTemplates)
      .catch(() => {})
  }, [])

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const saveSettings = async () => {
    setSaving(true)
    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      showToast('Changes saved successfully!')
    } catch {
      showToast('Failed to save. Try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleTemplateUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    templateName: string,
  ) => {
    const file = e.target.files?.[0]
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    fd.append('name', `${templateName}.docx`)
    await fetch('/api/templates', { method: 'POST', body: fd })
    const updated = await fetch('/api/templates').then((r) => r.json())
    setTemplates(updated)
    showToast(`${templateName}.docx uploaded!`)
  }

  const deleteTemplate = async (name: string) => {
    await fetch('/api/templates', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })
    const updated = await fetch('/api/templates').then((r) => r.json())
    setTemplates(updated)
    showToast('Template deleted.')
  }

  const update = (section: keyof SettingsData, key: string, val: string) =>
    setSettings((s) => ({
      ...s,
      [section]: { ...(s[section] as Record<string, string>), [key]: val },
    }))

  const handleChangePassword = async () => {
    setPassError('')
    if (!currentPass || !newPass || !confirmPass) {
      setPassError('All fields are required.')
      return
    }
    if (newPass !== confirmPass) {
      setPassError('New passwords do not match.')
      return
    }
    if (newPass.length < 8) {
      setPassError('Password must be at least 8 characters.')
      return
    }
    setPassLoading(true)
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: currentPass,
          newPassword: newPass,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setPassError(data.error ?? 'Failed to update password.')
      } else {
        setCurrentPass('')
        setNewPass('')
        setConfirmPass('')
        showToast('Password updated successfully!')
      }
    } catch {
      setPassError('Something went wrong. Try again.')
    } finally {
      setPassLoading(false)
    }
  }

  const handleDeleteAllDocs = async () => {
    if (!confirm('Are you sure? This will delete all document history.')) return
    try {
      await fetch('/api/docs/count', { method: 'DELETE' })
      showToast('All document history deleted.')
    } catch {
      showToast('Failed to delete docs.')
    }
  }

  const getInitials = (name: string) =>
    name
      ? name
          .split(' ')
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase()
      : 'HR'

  const tabs = [
    { id: 'company', label: 'Company', icon: Building2 },
    { id: 'profile', label: 'HR Profile', icon: User },
  ]

  const placeholders = [
    '{name}',
    '{employee_id}',
    '{designation}',
    '{department}',
    '{joining_date}',
    '{salary}',
    '{email}',
    '{manager}',
    '{current_date}',
    '{company_name}',
    '{company_address}',
    '{signatory_name}',
    '{signatory_designation}',
    '{place}',
  ]

  if (!loaded) {
    return <div className='settings-loading'>Loading settings...</div>
  }

  return (
    <div>
      <div className='topbar'>
        <div>
          <h1 className='page-title'>Settings</h1>
          <p className='page-sub'>
            Manage your company, templates, and profile
          </p>
        </div>
      </div>

      <div className='set-tabs'>
        {tabs.map((t) => (
          <button
            key={t.id}
            className={`set-tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id as Tab)}
          >
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'company' && (
        <div className='set-grid'>
          <div>
            {/* Company Info */}
            <div className='set-card'>
              <div className='set-card-title'>Company information</div>
              <div className='set-card-sub'>
                Appears on all generated documents
              </div>
              <Field label='Company name'>
                <input
                  className='set-input'
                  value={settings.company.name ?? ''}
                  onChange={(e) => update('company', 'name', e.target.value)}
                />
              </Field>
              <div className='set-row-2'>
                <Field label='CIN / Reg. no.'>
                  <input
                    className='set-input'
                    value={settings.company.cin ?? ''}
                    onChange={(e) => update('company', 'cin', e.target.value)}
                  />
                </Field>
                <Field label='GST number'>
                  <input
                    className='set-input'
                    value={settings.company.gst ?? ''}
                    onChange={(e) => update('company', 'gst', e.target.value)}
                  />
                </Field>
              </div>
              <Field label='Website'>
                <input
                  className='set-input'
                  value={settings.company.website ?? ''}
                  onChange={(e) => update('company', 'website', e.target.value)}
                />
              </Field>
              <Field label='Company email'>
                <input
                  className='set-input'
                  value={settings.company.email ?? ''}
                  onChange={(e) => update('company', 'email', e.target.value)}
                />
              </Field>
              <Field label='Phone'>
                <input
                  className='set-input'
                  value={settings.company.phone ?? ''}
                  onChange={(e) => update('company', 'phone', e.target.value)}
                />
              </Field>
            </div>

            {/* Address */}
            <div className='set-card'>
              <div className='set-card-title'>Registered address</div>
              <div className='set-card-sub'>
                Used in document footers and invoices
              </div>
              <Field label='Address line 1'>
                <input
                  className='set-input'
                  value={settings.company.address1 ?? ''}
                  onChange={(e) =>
                    update('company', 'address1', e.target.value)
                  }
                />
              </Field>
              <Field label='Address line 2'>
                <input
                  className='set-input'
                  value={settings.company.address2 ?? ''}
                  onChange={(e) =>
                    update('company', 'address2', e.target.value)
                  }
                />
              </Field>
              <div className='set-row-2'>
                <Field label='City'>
                  <input
                    className='set-input'
                    value={settings.company.city ?? ''}
                    onChange={(e) => update('company', 'city', e.target.value)}
                  />
                </Field>
                <Field label='PIN code'>
                  <input
                    className='set-input'
                    value={settings.company.pincode ?? ''}
                    onChange={(e) =>
                      update('company', 'pincode', e.target.value)
                    }
                  />
                </Field>
              </div>
              <div className='set-btn-row'>
                <button
                  className='btn btn-ghost'
                  onClick={() =>
                    fetch('/api/settings')
                      .then((r) => r.json())
                      .then((data) =>
                        setSettings({
                          company: {
                            ...EMPTY_SETTINGS.company,
                            ...(data.company ?? {}),
                          },
                          profile: {
                            ...EMPTY_SETTINGS.profile,
                            ...(data.profile ?? {}),
                          },
                          smtp: {
                            ...EMPTY_SETTINGS.smtp,
                            ...(data.smtp ?? {}),
                          },
                          notifications: data.notifications ?? {},
                        }),
                      )
                  }
                >
                  Reset
                </button>
                <button
                  className='btn btn-primary'
                  onClick={saveSettings}
                  disabled={saving}
                >
                  <Save size={14} /> {saving ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </div>

            {/* SMTP */}
            <div className='set-card'>
              <div
                className='set-card-title'
                style={{ display: 'flex', alignItems: 'center', gap: 8 }}
              >
                <Mail size={15} color='var(--accent)' /> Email / SMTP
              </div>
              <div className='set-card-sub'>
                Used to send documents to employees
              </div>
              <Field label='SMTP Host'>
                <input
                  className='set-input'
                  placeholder='smtp.gmail.com'
                  value={settings.smtp.host ?? ''}
                  onChange={(e) => update('smtp', 'host', e.target.value)}
                />
              </Field>
              <div className='set-row-2'>
                <Field label='Port'>
                  <input
                    className='set-input'
                    placeholder='465'
                    value={settings.smtp.port ?? '465'}
                    onChange={(e) => update('smtp', 'port', e.target.value)}
                  />
                </Field>
                <Field label='Security'>
                  <select
                    className='set-input'
                    value={settings.smtp.port === '465' ? 'ssl' : 'tls'}
                    onChange={(e) =>
                      update(
                        'smtp',
                        'port',
                        e.target.value === 'ssl' ? '465' : '587',
                      )
                    }
                  >
                    <option value='ssl'>SSL - port 465</option>
                    <option value='tls'>TLS - port 587</option>
                  </select>
                </Field>
              </div>
              <Field label='Username / Sender email'>
                <input
                  className='set-input'
                  placeholder='you@gmail.com'
                  value={settings.smtp.user ?? ''}
                  onChange={(e) => update('smtp', 'user', e.target.value)}
                />
              </Field>
              <Field label='Password / App password'>
                <input
                  className='set-input'
                  type='password'
                  placeholder='Gmail App Password'
                  value={settings.smtp.pass ?? ''}
                  onChange={(e) => update('smtp', 'pass', e.target.value)}
                />
              </Field>
              <div className='set-smtp-note'>
                Gmail setup: Google Account → Security → 2-Step Verification →
                App passwords → create one and paste it here.
              </div>
              <div className='set-btn-row'>
                <button
                  className='btn btn-ghost'
                  disabled={testingSmtp}
                  onClick={async () => {
                    setTestingSmtp(true)
                    try {
                      const res = await fetch('/api/email/test', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          smtp: settings.smtp,
                          to: settings.smtp.user,
                        }),
                      })
                      const d = await res.json()
                      showToast(
                        d.success
                          ? 'Test email sent. Check your inbox.'
                          : d.error,
                      )
                    } catch (e: unknown) {
                      showToast(e instanceof Error ? e.message : 'Test failed')
                    } finally {
                      setTestingSmtp(false)
                    }
                  }}
                >
                  {testingSmtp ? 'Sending...' : 'Send test email'}
                </button>
                <button
                  className='btn btn-primary'
                  onClick={saveSettings}
                  disabled={saving}
                >
                  <Save size={14} /> {saving ? 'Saving...' : 'Save SMTP'}
                </button>
              </div>
            </div>
          </div>

          <div>
            {/* Logo */}
            <div className='set-card'>
              <div className='set-card-title'>Company logo</div>
              <div className='set-card-sub'>Shown on document letterheads</div>
              <label className='set-upload-zone'>
                <input
                  type='file'
                  accept='.png,.svg,.jpg'
                  style={{ display: 'none' }}
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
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
                  PNG or SVG - max 2MB - 400 x 100px
                </div>
              </label>
            </div>

            {/* Document defaults */}
            <div className='set-card'>
              <div className='set-card-title'>Document defaults</div>
              <div className='set-card-sub'>Pre-filled on every document</div>
              <Field label='Signatory name'>
                <input
                  className='set-input'
                  value={settings.company.signatoryName ?? ''}
                  onChange={(e) =>
                    update('company', 'signatoryName', e.target.value)
                  }
                />
              </Field>
              <Field label='Signatory designation'>
                <input
                  className='set-input'
                  value={settings.company.signatoryDesignation ?? ''}
                  onChange={(e) =>
                    update('company', 'signatoryDesignation', e.target.value)
                  }
                />
              </Field>
              <Field label='Place (for agreements)'>
                <input
                  className='set-input'
                  value={settings.company.place ?? ''}
                  onChange={(e) => update('company', 'place', e.target.value)}
                />
              </Field>
              <Field label='Document footer note'>
                <input
                  className='set-input'
                  value={settings.company.footerNote ?? ''}
                  onChange={(e) =>
                    update('company', 'footerNote', e.target.value)
                  }
                />
              </Field>
              <div className='set-btn-row'>
                <button
                  className='btn btn-primary'
                  onClick={saveSettings}
                  disabled={saving}
                >
                  <Save size={14} /> {saving ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </div>

            {/* Placeholders */}
            <div className='set-card'>
              <div className='set-card-title'>Available placeholders</div>
              <div className='set-card-sub'>
                Copy these into your .docx template files
              </div>
              <div className='set-placeholders'>
                {placeholders.map((p) => (
                  <span
                    key={p}
                    className='set-placeholder'
                    onClick={() => {
                      navigator.clipboard.writeText(p)
                      showToast(`Copied ${p}`)
                    }}
                    style={{ cursor: 'pointer' }}
                    title='Click to copy'
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>

            {/* Templates */}
            <div className='set-card'>
              <div className='set-card-title'>Templates</div>
              <div className='set-card-sub'>
                Upload and manage document templates
              </div>
              <div className='set-template-list'>
                {templates.map((t) => (
                  <div key={t.value} className='set-template-row'>
                    <div className='set-t-icon'>DOC</div>
                    <div className='set-t-info'>
                      <div className='set-t-name'>{t.name}</div>
                      <div className='set-t-meta'>
                        {t.exists
                          ? `Updated ${t.updatedAt} - ${t.size}`
                          : 'Not uploaded yet'}
                      </div>
                    </div>
                    <span
                      className={`badge ${t.exists ? 'badge-ok' : 'badge-miss'}`}
                    >
                      {t.exists ? 'Active' : 'Missing'}
                    </span>
                    <div className='set-t-actions'>
                      <label className='t-action-btn' title='Upload'>
                        <input
                          type='file'
                          accept='.docx'
                          style={{ display: 'none' }}
                          onChange={(e) => handleTemplateUpload(e, t.value)}
                        />
                        <Upload size={13} />
                      </label>
                      {t.exists && (
                        <button
                          className='t-action-btn danger'
                          title='Delete'
                          onClick={() => deleteTemplate(t.name)}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <div className='set-grid'>
          <div>
            {/* HR Profile */}
            <div className='set-card'>
              <div className='set-card-title'>HR profile</div>
              <div className='set-card-sub'>
                Your personal details in the portal
              </div>
              <div className='set-profile-hero'>
                <div className='set-profile-av'>
                  {getInitials(settings.profile.name)}
                </div>
                <div>
                  <div className='set-profile-name'>
                    {settings.profile.name || 'Your Name'}
                  </div>
                  <div className='set-profile-role'>
                    {settings.profile.designation || 'HR'}
                  </div>
                </div>
              </div>
              <Field label='Full name'>
                <input
                  className='set-input'
                  value={settings.profile.name ?? ''}
                  onChange={(e) => update('profile', 'name', e.target.value)}
                />
              </Field>
              <div className='set-row-2'>
                <Field label='Designation'>
                  <input
                    className='set-input'
                    value={settings.profile.designation ?? ''}
                    onChange={(e) =>
                      update('profile', 'designation', e.target.value)
                    }
                  />
                </Field>
                <Field label='Employee ID'>
                  <input
                    className='set-input'
                    value={settings.profile.employeeId ?? ''}
                    onChange={(e) =>
                      update('profile', 'employeeId', e.target.value)
                    }
                  />
                </Field>
              </div>
              <Field label='Work email'>
                <input
                  className='set-input'
                  value={settings.profile.email ?? ''}
                  onChange={(e) => update('profile', 'email', e.target.value)}
                />
              </Field>
              <Field label='Phone'>
                <input
                  className='set-input'
                  value={settings.profile.phone ?? ''}
                  onChange={(e) => update('profile', 'phone', e.target.value)}
                />
              </Field>
              <div className='set-btn-row'>
                <button
                  className='btn btn-primary'
                  onClick={saveSettings}
                  disabled={saving}
                >
                  <Save size={14} /> {saving ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </div>
          </div>

          <div>
            {/* Change Password */}
            <div className='set-card'>
              <div className='set-card-title'>Change password</div>
              <div className='set-card-sub'>Keep your account secure</div>
              <Field label='Current password'>
                <input
                  className='set-input'
                  type='password'
                  placeholder='••••••••'
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                />
              </Field>
              <Field label='New password'>
                <input
                  className='set-input'
                  type='password'
                  placeholder='Min 8 characters'
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                />
              </Field>
              <Field label='Confirm password'>
                <input
                  className='set-input'
                  type='password'
                  placeholder='Repeat new password'
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                />
              </Field>
              {passError && (
                <div
                  style={{
                    background: 'rgba(239,68,68,0.1)',
                    border: '1px solid rgba(239,68,68,0.3)',
                    borderRadius: 10,
                    padding: '10px 14px',
                    fontSize: 13,
                    color: '#f87171',
                  }}
                >
                  {passError}
                </div>
              )}
              <div className='set-btn-row'>
                <button
                  className='btn btn-primary'
                  onClick={handleChangePassword}
                  disabled={passLoading}
                >
                  <Save size={14} />{' '}
                  {passLoading ? 'Updating...' : 'Update password'}
                </button>
              </div>
            </div>

            {/* Danger Zone */}
            <div
              className='set-card'
              style={{ borderColor: 'rgba(245,101,101,.3)' }}
            >
              <div className='set-card-title' style={{ color: '#fc8181' }}>
                Danger zone
              </div>
              <div className='set-card-sub'>These actions cannot be undone</div>
              <div className='danger-zone-row'>
                <div>
                  <div style={{ fontSize: 13, color: 'var(--text)' }}>
                    Delete all generated docs
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: 'var(--muted)',
                      marginTop: 2,
                    }}
                  >
                    Removes all document history
                  </div>
                </div>
                <button
                  className='btn btn-danger'
                  onClick={handleDeleteAllDocs}
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className='set-toast'>{toast}</div>}
    </div>
  )
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<div className='settings-loading'>Loading...</div>}>
      <SettingsInner />
    </Suspense>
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
