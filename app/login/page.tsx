'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  FileText,
  Globe,
  GitGraph,
} from 'lucide-react'
import Link from 'next/link'

const ERROR_CONFIG: Record<
  string,
  {
    icon: string
    title: string
    message: string
    color: string
    bg: string
    border: string
  }
> = {
  NOT_FOUND: {
    icon: '🔍',
    title: 'Account not found',
    message:
      'No account exists with this email address. Please register first.',
    color: '#f87171',
    bg: 'rgba(239,68,68,0.08)',
    border: 'rgba(239,68,68,0.25)',
  },
  WRONG_PASSWORD: {
    icon: '🔐',
    title: 'Wrong password',
    message: 'The password you entered is incorrect. Please try again.',
    color: '#f87171',
    bg: 'rgba(239,68,68,0.08)',
    border: 'rgba(239,68,68,0.25)',
  },
  PENDING: {
    icon: '⏳',
    title: 'Account pending approval',
    message:
      'Your account is awaiting admin approval. You will be notified once approved.',
    color: '#f6ad55',
    bg: 'rgba(246,173,85,0.08)',
    border: 'rgba(246,173,85,0.3)',
  },
  SUSPENDED: {
    icon: '🚫',
    title: 'Account suspended',
    message:
      'Your account has been suspended. Please contact your administrator.',
    color: '#fc8181',
    bg: 'rgba(245,101,101,0.08)',
    border: 'rgba(245,101,101,0.3)',
  },
  SERVER_ERROR: {
    icon: '⚙️',
    title: 'Server error',
    message: 'Something went wrong on our end. Please try again in a moment.',
    color: '#f87171',
    bg: 'rgba(239,68,68,0.08)',
    border: 'rgba(239,68,68,0.25)',
  },
}

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [oauthLoading, setOauthLoading] = useState<string | null>(null)
  const [errorCode, setErrorCode] = useState<string | null>(null)

  const handleCredentials = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorCode(null)

    try {
      const statusData = await fetch('/api/auth/check-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      }).then((r) => r.json())

      if (statusData.code !== 'OK') {
        setErrorCode(statusData.code)
        return
      }

      const res = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (!res?.error) {
        router.push('/')
        router.refresh()
      } else {
        setErrorCode('WRONG_PASSWORD')
      }
    } catch {
      setErrorCode('SERVER_ERROR')
    } finally {
      setLoading(false)
    }
  }

  const handleOAuth = async (provider: 'google' | 'github') => {
    setOauthLoading(provider)
    await signIn(provider, { callbackUrl: '/' })
  }

  const err = errorCode ? ERROR_CONFIG[errorCode] : null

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
            Welcome back
          </h1>
          <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 6 }}>
            Sign in to AntDocs Portal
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
          {/* OAuth buttons */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
            {[
              { provider: 'google' as const, label: 'Google', Icon: Globe },
              { provider: 'github' as const, label: 'GitHub', Icon: GitGraph },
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
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>
              or continue with email
            </span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          {/* Form */}
          <form
            onSubmit={handleCredentials}
            style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
          >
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
                    color:
                      errorCode === 'NOT_FOUND' ? '#f87171' : 'var(--muted)',
                  }}
                />
                <input
                  type='email'
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setErrorCode(null)
                  }}
                  placeholder='you@antbox.com'
                  required
                  style={{
                    width: '100%',
                    padding: '12px 14px 12px 42px',
                    background: 'var(--card2)',
                    border: `1px solid ${errorCode === 'NOT_FOUND' ? 'rgba(239,68,68,0.5)' : 'var(--border)'}`,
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
                    color:
                      errorCode === 'WRONG_PASSWORD'
                        ? '#f87171'
                        : 'var(--muted)',
                  }}
                />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setErrorCode(null)
                  }}
                  placeholder='••••••••'
                  required
                  style={{
                    width: '100%',
                    padding: '12px 44px 12px 42px',
                    background: 'var(--card2)',
                    border: `1px solid ${errorCode === 'WRONG_PASSWORD' ? 'rgba(239,68,68,0.5)' : 'var(--border)'}`,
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
            {err && (
              <div
                style={{
                  background: err.bg,
                  border: `1px solid ${err.border}`,
                  borderRadius: 12,
                  padding: '12px 16px',
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                  animation: 'fadeIn 0.2s ease',
                }}
              >
                <span style={{ fontSize: 18, flexShrink: 0, lineHeight: 1.3 }}>
                  {err.icon}
                </span>
                <div>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: 13,
                      color: err.color,
                      marginBottom: 2,
                    }}
                  >
                    {err.title}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: err.color,
                      opacity: 0.85,
                      lineHeight: 1.5,
                    }}
                  >
                    {err.message}
                  </div>
                  {errorCode === 'PENDING' && (
                    <div
                      style={{
                        marginTop: 6,
                        fontSize: 11,
                        color: '#f6ad55',
                        opacity: 0.75,
                      }}
                    >
                      💡 Contact your AntDocs admin to get approved faster.
                    </div>
                  )}
                  {errorCode === 'NOT_FOUND' && (
                    <Link
                      href='/register'
                      style={{
                        display: 'inline-block',
                        marginTop: 6,
                        fontSize: 12,
                        color: '#f87171',
                        textDecoration: 'underline',
                      }}
                    >
                      Create an account →
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Info note — same style as register page */}
            <div
              style={{
                background: 'rgba(108,99,255,0.08)',
                border: '1px solid rgba(108,99,255,0.2)',
                borderRadius: 12,
                padding: '10px 14px',
                fontSize: 12,
                color: 'var(--muted)',
                lineHeight: 1.5,
              }}
            >
              ℹ️ Only approved AntBox team members can sign in.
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
                boxShadow: loading ? 'none' : '0 4px 16px rgba(108,99,255,0.3)',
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
                  Signing in...
                </>
              ) : (
                'Sign In →'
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
            Don&apos;t have an account?{' '}
            <Link
              href='/register'
              style={{
                color: 'var(--accent)',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Register
            </Link>
          </p>
        </div>

        {/* Antbox branding footer */}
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