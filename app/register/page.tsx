'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  FileText,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Globe,
  GitGraph,
} from 'lucide-react'
import Link from 'next/link'
import { signIn } from 'next-auth/react'

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [oauthLoading, setOauthLoading] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isAdmin, setIsAdmin] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    })
    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(data.error)
    } else {
      setIsAdmin(data.role === 'admin')
      setMessage(data.message)
      if (data.role === 'admin') {
        setTimeout(() => router.push('/login'), 2500)
      }
    }
  }

  const handleOAuth = async (provider: 'google' | 'github') => {
    setOauthLoading(provider)
    await signIn(provider, { callbackUrl: '/' })
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Logo + heading */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: 18,
              background: 'linear-gradient(135deg, var(--accent), #4fd1c5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
              boxShadow: '0 8px 24px rgba(108,99,255,0.3)',
            }}
          >
            <FileText size={30} color='white' />
          </div>
          <h1
            style={{
              fontSize: 26,
              fontWeight: 700,
              color: 'var(--text)',
              margin: 0,
            }}
          >
            Create account
          </h1>
          <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 6 }}>
            Register for AntDocs
          </p>
        </div>

        {/* Card */}
        <div
          style={{
            background: 'var(--card)',
            border: '1px solid var(--border)',
            borderRadius: 24,
            padding: 32,
          }}
        >
          {/* ── Success state ── */}
          {message ? (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <div style={{ fontSize: 52, marginBottom: 16 }}>
                {isAdmin ? '🎉' : '⏳'}
              </div>
              <div
                style={{
                  fontSize: 17,
                  fontWeight: 700,
                  color: 'var(--text)',
                  marginBottom: 10,
                }}
              >
                {isAdmin ? 'Welcome to AntDocs!' : 'Registration Submitted'}
              </div>
              <div
                style={{
                  fontSize: 14,
                  color: 'var(--muted)',
                  lineHeight: 1.7,
                  marginBottom: 20,
                }}
              >
                {message}
              </div>

              {isAdmin ? (
                <div
                  style={{
                    background: 'rgba(79,209,197,0.08)',
                    border: '1px solid rgba(79,209,197,0.25)',
                    borderRadius: 12,
                    padding: '10px 14px',
                    fontSize: 12,
                    color: '#81e6d9',
                  }}
                >
                  Redirecting you to login...
                </div>
              ) : (
                <>
                  <div
                    style={{
                      background: 'rgba(246,173,85,0.08)',
                      border: '1px solid rgba(246,173,85,0.25)',
                      borderRadius: 12,
                      padding: '12px 14px',
                      fontSize: 12,
                      color: '#f6ad55',
                      lineHeight: 1.6,
                      marginBottom: 20,
                      textAlign: 'left',
                    }}
                  >
                    💡 Your request has been sent to the AntDocs admin. You will
                    be able to login once they approve your account.
                  </div>
                  <Link
                    href='/login'
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      color: 'var(--accent)',
                      fontWeight: 600,
                      fontSize: 14,
                      textDecoration: 'none',
                    }}
                  >
                    ← Back to Login
                  </Link>
                </>
              )}
            </div>
          ) : (
            <>
              {/* OAuth buttons */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
                {[
                  { provider: 'google' as const, label: 'Google', Icon: Globe },
                  {
                    provider: 'github' as const,
                    label: 'GitHub',
                    Icon: GitGraph,
                  },
                ].map(({ provider, label, Icon }) => (
                  <button
                    key={provider}
                    onClick={() => handleOAuth(provider)}
                    disabled={!!oauthLoading}
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      padding: '11px 16px',
                      borderRadius: 12,
                      border: '1px solid var(--border)',
                      background: 'var(--card2)',
                      color: 'var(--text)',
                      fontSize: 14,
                      cursor: oauthLoading ? 'not-allowed' : 'pointer',
                      fontWeight: 500,
                      opacity: oauthLoading ? 0.6 : 1,
                      transition: 'border-color .15s',
                    }}
                  >
                    <Icon size={16} />
                    {oauthLoading === provider ? 'Connecting...' : label}
                  </button>
                ))}
              </div>

              {/* Divider */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 24,
                }}
              >
                <div
                  style={{ flex: 1, height: 1, background: 'var(--border)' }}
                />
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                  or continue with email
                </span>
                <div
                  style={{ flex: 1, height: 1, background: 'var(--border)' }}
                />
              </div>

              {/* Form */}
              <form
                onSubmit={handleSubmit}
                style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
              >
                {/* Full name */}
                <div>
                  <label
                    style={{
                      fontSize: 11,
                      color: 'var(--muted)',
                      fontWeight: 600,
                      display: 'block',
                      marginBottom: 6,
                      letterSpacing: '0.06em',
                    }}
                  >
                    FULL NAME
                  </label>
                  <div style={{ position: 'relative' }}>
                    <User
                      size={15}
                      style={{
                        position: 'absolute',
                        left: 14,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: 'var(--muted)',
                      }}
                    />
                    <input
                      type='text'
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value)
                        setError('')
                      }}
                      placeholder='John Doe'
                      required
                      style={{
                        width: '100%',
                        padding: '12px 14px 12px 42px',
                        background: 'var(--card2)',
                        border: '1px solid var(--border)',
                        borderRadius: 12,
                        color: 'var(--text)',
                        fontSize: 14,
                        outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'border-color .15s',
                      }}
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label
                    style={{
                      fontSize: 11,
                      color: 'var(--muted)',
                      fontWeight: 600,
                      display: 'block',
                      marginBottom: 6,
                      letterSpacing: '0.06em',
                    }}
                  >
                    EMAIL
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail
                      size={15}
                      style={{
                        position: 'absolute',
                        left: 14,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: 'var(--muted)',
                      }}
                    />
                    <input
                      type='email'
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        setError('')
                      }}
                      placeholder='you@antbox.com'
                      required
                      style={{
                        width: '100%',
                        padding: '12px 14px 12px 42px',
                        background: 'var(--card2)',
                        border: `1px solid ${error.toLowerCase().includes('email') ? 'rgba(239,68,68,0.5)' : 'var(--border)'}`,
                        borderRadius: 12,
                        color: 'var(--text)',
                        fontSize: 14,
                        outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'border-color .15s',
                      }}
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label
                    style={{
                      fontSize: 11,
                      color: 'var(--muted)',
                      fontWeight: 600,
                      display: 'block',
                      marginBottom: 6,
                      letterSpacing: '0.06em',
                    }}
                  >
                    PASSWORD
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Lock
                      size={15}
                      style={{
                        position: 'absolute',
                        left: 14,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: 'var(--muted)',
                      }}
                    />
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value)
                        setError('')
                      }}
                      placeholder='Min 6 characters'
                      required
                      minLength={6}
                      style={{
                        width: '100%',
                        padding: '12px 44px 12px 42px',
                        background: 'var(--card2)',
                        border: '1px solid var(--border)',
                        borderRadius: 12,
                        color: 'var(--text)',
                        fontSize: 14,
                        outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'border-color .15s',
                      }}
                    />
                    <button
                      type='button'
                      onClick={() => setShowPass(!showPass)}
                      style={{
                        position: 'absolute',
                        right: 14,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--muted)',
                        padding: 0,
                        display: 'flex',
                      }}
                    >
                      {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {/* Error box */}
                {error && (
                  <div
                    style={{
                      background: 'rgba(239,68,68,0.08)',
                      border: '1px solid rgba(239,68,68,0.25)',
                      borderRadius: 12,
                      padding: '12px 16px',
                      display: 'flex',
                      gap: 10,
                      alignItems: 'flex-start',
                      fontSize: 13,
                      color: '#f87171',
                      animation: 'fadeIn 0.2s ease',
                    }}
                  >
                    <span style={{ fontSize: 16, flexShrink: 0 }}>⚠️</span>
                    <div>
                      <div style={{ fontWeight: 600, marginBottom: 2 }}>
                        Registration Failed
                      </div>
                      <div style={{ opacity: 0.85, fontSize: 12 }}>{error}</div>
                    </div>
                  </div>
                )}

                {/* Info note */}
                <div
                  style={{
                    background: 'rgba(108,99,255,0.08)',
                    border: '1px solid rgba(108,99,255,0.2)',
                    borderRadius: 12,
                    padding: '10px 14px',
                    fontSize: 12,
                    color: 'var(--muted)',
                    lineHeight: 1.6,
                  }}
                >
                  ℹ️ First registered user becomes AntDocs admin. Others need
                  admin approval to access the portal.
                </div>

                {/* Submit */}
                <button
                  type='submit'
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '13px',
                    background: loading
                      ? 'var(--border)'
                      : 'linear-gradient(135deg, var(--accent), #5b52f0)',
                    border: 'none',
                    borderRadius: 12,
                    color: 'white',
                    fontSize: 15,
                    fontWeight: 600,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.7 : 1,
                    marginTop: 4,
                    boxShadow: loading
                      ? 'none'
                      : '0 4px 16px rgba(108,99,255,0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    transition: '.2s',
                  }}
                >
                  {loading ? (
                    <>
                      <div
                        style={{
                          width: 16,
                          height: 16,
                          border: '2px solid rgba(255,255,255,0.3)',
                          borderTopColor: '#fff',
                          borderRadius: '50%',
                          animation: 'spin 0.7s linear infinite',
                        }}
                      />
                      Creating account...
                    </>
                  ) : (
                    'Create Account →'
                  )}
                </button>
              </form>

              <p
                style={{
                  fontSize: 13,
                  color: 'var(--muted)',
                  textAlign: 'center',
                  marginTop: 20,
                  marginBottom: 0,
                }}
              >
                Already have an account?{' '}
                <Link
                  href='/login'
                  style={{
                    color: 'var(--accent)',
                    fontWeight: 600,
                    textDecoration: 'none',
                  }}
                >
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>

        {/* Antbox footer */}
        <p
          style={{
            textAlign: 'center',
            marginTop: 24,
            fontSize: 12,
            color: 'var(--muted)',
            opacity: 0.6,
          }}
        >
          © {new Date().getFullYear()} AntDocs Portal
        </p>
      </div>
    </div>
  )
}