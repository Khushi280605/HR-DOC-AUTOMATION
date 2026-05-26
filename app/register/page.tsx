'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FileText, Mail, Lock, User } from 'lucide-react'
import Link from 'next/link'

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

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
      setMessage(data.message)
      if (data.role === 'admin') setTimeout(() => router.push('/login'), 2000)
    }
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
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: 'linear-gradient(135deg, var(--accent), #4fd1c5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <FileText size={28} color='white' />
          </div>
          <h1
            style={{
              fontSize: 24,
              fontWeight: 700,
              color: 'var(--text)',
              margin: 0,
            }}
          >
            Create Account
          </h1>
          <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 6 }}>
            Register for HRDocs Portal
          </p>
        </div>

        <div
          style={{
            background: 'var(--card)',
            border: '1px solid var(--border)',
            borderRadius: 20,
            padding: 32,
          }}
        >
          <form
            onSubmit={handleSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
          >
            {[
              {
                label: 'FULL NAME',
                value: name,
                set: setName,
                type: 'text',
                icon: User,
                placeholder: 'John Doe',
              },
              {
                label: 'EMAIL',
                value: email,
                set: setEmail,
                type: 'email',
                icon: Mail,
                placeholder: 'you@company.com',
              },
              {
                label: 'PASSWORD',
                value: password,
                set: setPassword,
                type: 'password',
                icon: Lock,
                placeholder: '••••••••',
              },
            ].map(({ label, value, set, type, icon: Icon, placeholder }) => (
              <div key={label}>
                <label
                  style={{
                    fontSize: 12,
                    color: 'var(--muted)',
                    fontWeight: 500,
                    display: 'block',
                    marginBottom: 6,
                  }}
                >
                  {label}
                </label>
                <div style={{ position: 'relative' }}>
                  <Icon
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
                    type={type}
                    value={value}
                    onChange={(e) => set(e.target.value)}
                    placeholder={placeholder}
                    required
                    style={{
                      width: '100%',
                      padding: '11px 14px 11px 40px',
                      background: 'var(--card2)',
                      border: '1px solid var(--border)',
                      borderRadius: 12,
                      color: 'var(--text)',
                      fontSize: 14,
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>
            ))}

            {error && (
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
                {error}
              </div>
            )}
            {message && (
              <div
                style={{
                  background: 'rgba(34,197,94,0.1)',
                  border: '1px solid rgba(34,197,94,0.3)',
                  borderRadius: 10,
                  padding: '10px 14px',
                  fontSize: 13,
                  color: '#4ade80',
                }}
              >
                {message}
              </div>
            )}

            <button
              type='submit'
              disabled={loading}
              style={{
                width: '100%',
                padding: 12,
                background: 'linear-gradient(135deg, var(--accent), #5b52f0)',
                border: 'none',
                borderRadius: 12,
                color: 'white',
                fontSize: 15,
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                marginTop: 4,
              }}
            >
              {loading ? 'Creating account...' : 'Register'}
            </button>
          </form>

          <p
            style={{
              fontSize: 13,
              color: 'var(--muted)',
              textAlign: 'center',
              marginTop: 20,
            }}
          >
            Already have an account?{' '}
            <Link href='/login' style={{ color: 'var(--accent)' }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
