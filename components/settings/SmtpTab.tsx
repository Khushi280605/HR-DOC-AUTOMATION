'use client'
import { useState } from 'react'
import { Save, Mail, CheckCircle, AlertCircle } from 'lucide-react'

type SmtpSettings = {
  host: string
  port: string
  user: string
  pass: string
}

type Props = {
  smtp: SmtpSettings
  onChange: (key: string, val: string) => void
  onSave: () => void
  saving: boolean
}

const PROVIDERS = [
  {
    label: 'Gmail',
    host: 'smtp.gmail.com',
    port: '587',
    note: 'Enable 2FA → App Passwords → create one for "Mail"',
  },
  {
    label: 'Outlook',
    host: 'smtp.office365.com',
    port: '587',
    note: 'Use your Microsoft account password',
  },
  {
    label: 'Yahoo',
    host: 'smtp.mail.yahoo.com',
    port: '465',
    note: 'Enable App Password in Yahoo Account Security',
  },
  {
    label: 'Zoho',
    host: 'smtp.zoho.com',
    port: '587',
    note: 'Use your Zoho account password',
  },
]

export default function SmtpTab({ smtp, onChange, onSave, saving }: Props) {
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{
    ok: boolean
    msg: string
  } | null>(null)

  const handleTest = async () => {
    if (!smtp.host || !smtp.user || !smtp.pass) {
      setTestResult({
        ok: false,
        msg: 'Fill in host, username and password first.',
      })
      return
    }
    setTesting(true)
    setTestResult(null)
    try {
      const res = await fetch('/api/email/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ smtp, to: smtp.user }),
      })
      const d = await res.json()
      setTestResult(
        d.success
          ? { ok: true, msg: 'Test email sent! Check your inbox.' }
          : { ok: false, msg: d.error || 'Failed to send.' },
      )
    } catch (e: unknown) {
      setTestResult({
        ok: false,
        msg: e instanceof Error ? e.message : 'Network error.',
      })
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className='set-grid'>
      {/* LEFT — config */}
      <div>
        <div className='set-card'>
          <div
            className='set-card-title'
            style={{ display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <Mail size={15} color='var(--accent)' /> SMTP configuration
          </div>
          <div className='set-card-sub'>
            Used to send documents directly to employees
          </div>

          <Field label='SMTP host'>
            <input
              className='set-input'
              placeholder='smtp.gmail.com'
              value={smtp.host}
              onChange={(e) => onChange('host', e.target.value)}
            />
          </Field>

          <div className='set-row-2'>
            <Field label='Port'>
              <input
                className='set-input'
                placeholder='587'
                value={smtp.port}
                onChange={(e) => onChange('port', e.target.value)}
              />
            </Field>
            <Field label='Security'>
              <select
                className='set-input'
                value={smtp.port === '465' ? 'ssl' : 'tls'}
                onChange={(e) =>
                  onChange('port', e.target.value === 'ssl' ? '465' : '587')
                }
              >
                <option value='tls'>TLS — port 587</option>
                <option value='ssl'>SSL — port 465</option>
              </select>
            </Field>
          </div>

          <Field label='Sender email / username'>
            <input
              className='set-input'
              type='email'
              placeholder='you@gmail.com'
              value={smtp.user}
              onChange={(e) => onChange('user', e.target.value)}
            />
          </Field>

          <Field label='Password / App password'>
            <input
              className='set-input'
              type='password'
              placeholder='App password (not your real password)'
              value={smtp.pass}
              onChange={(e) => onChange('pass', e.target.value)}
            />
          </Field>

          <div className='set-smtp-note'>
            💡 <strong>Gmail:</strong> Account → Security → 2-Step Verification
            → App passwords → Mail → copy the 16-character code above.
          </div>

          {testResult && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '11px 14px',
                borderRadius: 10,
                marginTop: 12,
                background: testResult.ok
                  ? 'rgba(79,209,197,0.08)'
                  : 'rgba(245,101,101,0.08)',
                border: `1px solid ${testResult.ok ? 'rgba(79,209,197,0.3)' : 'rgba(245,101,101,0.3)'}`,
                color: testResult.ok ? 'var(--accent2)' : '#fc8181',
                fontSize: 13,
              }}
            >
              {testResult.ok ? (
                <CheckCircle size={14} />
              ) : (
                <AlertCircle size={14} />
              )}
              {testResult.msg}
            </div>
          )}

          <div className='set-btn-row' style={{ marginTop: 16 }}>
            <button
              className='btn btn-ghost'
              onClick={handleTest}
              disabled={testing}
            >
              {testing ? 'Sending...' : 'Send test email'}
            </button>
            <button
              className='btn btn-primary'
              onClick={onSave}
              disabled={saving}
            >
              <Save size={14} /> {saving ? 'Saving...' : 'Save SMTP'}
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT — provider presets */}
      <div>
        <div className='set-card'>
          <div className='set-card-title'>Quick setup</div>
          <div className='set-card-sub'>
            Click a provider to auto-fill host and port
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {PROVIDERS.map((p) => (
              <div
                key={p.label}
                style={{
                  padding: '14px 0',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 4,
                  }}
                >
                  <span
                    style={{
                      fontWeight: 600,
                      color: 'var(--text)',
                      fontSize: 13,
                    }}
                  >
                    {p.label}
                  </span>
                  <button
                    onClick={() => {
                      onChange('host', p.host)
                      onChange('port', p.port)
                    }}
                    style={{
                      fontSize: 11,
                      padding: '3px 10px',
                      borderRadius: 6,
                      border: '1px solid var(--border)',
                      background: 'var(--card2)',
                      color: 'var(--accent)',
                      cursor: 'pointer',
                      fontWeight: 500,
                    }}
                  >
                    Use this
                  </button>
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: 'var(--muted)',
                    marginBottom: 2,
                  }}
                >
                  {p.host} · port {p.port}
                </div>
                <div style={{ fontSize: 11, color: 'rgba(136,146,164,0.7)' }}>
                  {p.note}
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