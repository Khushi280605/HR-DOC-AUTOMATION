'use client'
import { useState } from 'react'
import {
  Save,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Trash2,
} from 'lucide-react'
import { useSession } from 'next-auth/react'

type Props = {
  showToast: (msg: string) => void
}

export default function AccountTab({ showToast }: Props) {
  const { data: session } = useSession()

  const [currentPw, setCurrentPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [saving, setSaving] = useState(false)
  const [pwResult, setPwResult] = useState<{ ok: boolean; msg: string } | null>(
    null,
  )

  const handleChangePassword = async () => {
    setPwResult(null)
    if (!currentPw || !newPw || !confirmPw) {
      setPwResult({ ok: false, msg: 'All fields are required.' })
      return
    }
    if (newPw.length < 8) {
      setPwResult({
        ok: false,
        msg: 'New password must be at least 8 characters.',
      })
      return
    }
    if (newPw !== confirmPw) {
      setPwResult({ ok: false, msg: 'New passwords do not match.' })
      return
    }
    if (newPw === currentPw) {
      setPwResult({
        ok: false,
        msg: 'New password must be different from current.',
      })
      return
    }

    setSaving(true)
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: currentPw,
          newPassword: newPw,
        }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error)
      setPwResult({ ok: true, msg: 'Password updated successfully!' })
      setCurrentPw('')
      setNewPw('')
      setConfirmPw('')
    } catch (e: unknown) {
      setPwResult({
        ok: false,
        msg: e instanceof Error ? e.message : 'Failed to update password.',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteDocs = async () => {
    if (!confirm('Delete all document history? This cannot be undone.')) return
    try {
      await fetch('/api/docs/count', { method: 'DELETE' })
      showToast('All document history deleted.')
    } catch {
      showToast('Failed to delete.')
    }
  }

  const initials =
    session?.user?.name
      ?.split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() ?? 'U'

  return (
    <div className='set-grid'>
      {/* LEFT — account info */}
      <div>
        <div className='set-card'>
          <div className='set-card-title'>Logged in account</div>
          <div className='set-card-sub'>Your portal login details</div>

          <div className='set-profile-hero'>
            <div className='set-profile-av'>{initials}</div>
            <div>
              <div className='set-profile-name'>
                {session?.user?.name || '—'}
              </div>
              <div className='set-profile-role'>
                {session?.user?.email || '—'}
              </div>
            </div>
          </div>

          <div
            style={{
              background: 'var(--bg)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: '12px 16px',
            }}
          >
            {[
              { label: 'Name', value: session?.user?.name || '—' },
              { label: 'Email', value: session?.user?.email || '—' },
              { label: 'Role', value: (session?.user as any)?.role || 'admin' },
            ].map((row) => (
              <div
                key={row.label}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid rgba(255,255,255,0.04)',
                  fontSize: 13,
                }}
              >
                <span style={{ color: 'var(--muted)' }}>{row.label}</span>
                <span style={{ color: 'var(--text)', fontWeight: 500 }}>
                  {row.value}
                </span>
              </div>
            ))}
          </div>

          <div className='set-smtp-note' style={{ marginTop: 14 }}>
            To update your name or email, contact the system administrator or
            register a new account.
          </div>
        </div>

        {/* Danger zone */}
        <div
          className='set-card'
          style={{ borderColor: 'rgba(245,101,101,0.3)' }}
        >
          <div className='set-card-title' style={{ color: '#fc8181' }}>
            Danger zone
          </div>
          <div className='set-card-sub'>
            Irreversible actions — proceed carefully
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '14px 0',
            }}
          >
            <div>
              <div
                style={{ fontSize: 13, color: 'var(--text)', fontWeight: 500 }}
              >
                Delete all generated docs
              </div>
              <div
                style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}
              >
                Clears all document history from the database
              </div>
            </div>
            <button className='btn btn-danger' onClick={handleDeleteDocs}>
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT — change password */}
      <div>
        <div className='set-card'>
          <div className='set-card-title'>Change password</div>
          <div className='set-card-sub'>Keep your account secure</div>

          <Field label='Current password'>
            <div style={{ position: 'relative' }}>
              <input
                className='set-input'
                type={showCurrent ? 'text' : 'password'}
                placeholder='••••••••'
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                style={{ paddingRight: 40 }}
              />
              <button
                onClick={() => setShowCurrent(!showCurrent)}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--muted)',
                  cursor: 'pointer',
                  display: 'flex',
                }}
              >
                {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </Field>

          <Field label='New password'>
            <div style={{ position: 'relative' }}>
              <input
                className='set-input'
                type={showNew ? 'text' : 'password'}
                placeholder='Min 8 characters'
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                style={{ paddingRight: 40 }}
              />
              <button
                onClick={() => setShowNew(!showNew)}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--muted)',
                  cursor: 'pointer',
                  display: 'flex',
                }}
              >
                {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </Field>

          <Field label='Confirm new password'>
            <input
              className='set-input'
              type='password'
              placeholder='Repeat new password'
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
            />
          </Field>

          {/* Password strength indicator */}
          {newPw && (
            <div style={{ marginTop: -6, marginBottom: 8 }}>
              <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: 3,
                      borderRadius: 2,
                      background:
                        newPw.length >= i * 3
                          ? i <= 1
                            ? '#fc8181'
                            : i === 2
                              ? '#f6ad55'
                              : i === 3
                                ? '#4fd1c5'
                                : '#6c63ff'
                          : 'var(--border)',
                      transition: '0.2s',
                    }}
                  />
                ))}
              </div>
              <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                {newPw.length < 4
                  ? 'Too short'
                  : newPw.length < 7
                    ? 'Weak'
                    : newPw.length < 10
                      ? 'Good'
                      : 'Strong'}
              </span>
            </div>
          )}

          {pwResult && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '11px 14px',
                borderRadius: 10,
                marginBottom: 12,
                background: pwResult.ok
                  ? 'rgba(79,209,197,0.08)'
                  : 'rgba(245,101,101,0.08)',
                border: `1px solid ${pwResult.ok ? 'rgba(79,209,197,0.3)' : 'rgba(245,101,101,0.3)'}`,
                color: pwResult.ok ? 'var(--accent2)' : '#fc8181',
                fontSize: 13,
              }}
            >
              {pwResult.ok ? (
                <CheckCircle size={14} />
              ) : (
                <AlertCircle size={14} />
              )}
              {pwResult.msg}
            </div>
          )}

          <div className='set-btn-row'>
            <button
              className='btn btn-primary'
              onClick={handleChangePassword}
              disabled={saving}
            >
              <Save size={14} /> {saving ? 'Updating...' : 'Update password'}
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