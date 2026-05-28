'use client'
import { useEffect, useState, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import {
  Users,
  CheckCircle,
  XCircle,
  Trash2,
  Clock,
  ShieldCheck,
  ShieldOff,
  Search,
  RefreshCw,
} from 'lucide-react'

type User = {
  _id: string
  name: string
  email: string
  role: 'admin' | 'approved' | 'pending' | 'suspended'
  createdAt: string
}

const ROLE_STYLE: Record<string, { bg: string; color: string; label: string }> =
  {
    admin: { bg: 'rgba(99,102,241,0.15)', color: '#818cf8', label: 'Admin' },
    approved: {
      bg: 'rgba(34,197,94,0.15)',
      color: '#4ade80',
      label: 'Approved',
    },
    pending: { bg: 'rgba(234,179,8,0.15)', color: '#facc15', label: 'Pending' },
    suspended: {
      bg: 'rgba(239,68,68,0.15)',
      color: '#f87171',
      label: 'Suspended',
    },
  }

export default function AdminUsersPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<string>('all')
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null)
  const [acting, setActing] = useState<string | null>(null)

  const showToast = useCallback((msg: string, ok = true) => {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }, [])

  const loadUsers = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true)
      try {
        const res = await fetch('/api/admin/users', { signal })
        if (!res.ok) throw new Error('Failed')
        const data = await res.json()
        setUsers(Array.isArray(data) ? data : [])
      } catch (err: any) {
        if (err.name === 'AbortError') return
        showToast('Failed to load users', false)
      } finally {
        setLoading(false)
      }
    },
    [showToast],
  )

  // ── Session guard ──────────────────────────────────────
  useEffect(() => {
    if (status === 'loading') return

    if (!session) {
      router.replace('/login')
      return
    }

    const role = (session.user as any)?.role
    if (role !== 'admin') {
      router.replace('/')
      return
    }

    const controller = new AbortController()
    ;(async () => {
      await loadUsers(controller.signal)
    })()
    return () => controller.abort()
  }, [status, session, router, loadUsers])

  const updateRole = async (id: string, role: string, label: string) => {
    setActing(id + role)
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, role }),
      })
      if (res.ok) {
        const updated = await res.json()
        setUsers((u) =>
          u.map((x) => (x._id === id ? { ...x, role: updated.role } : x)),
        )
        showToast(`✅ User ${label}`)
      } else {
        const err = await res.json()
        showToast(`❌ ${err.error ?? 'Failed to update'}`, false)
      }
    } catch {
      showToast('❌ Network error', false)
    } finally {
      setActing(null)
    }
  }

  const remove = async (id: string) => {
    if (!confirm('Delete this user permanently?')) return
    setActing(id + 'delete')
    try {
      const res = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      if (res.ok) {
        setUsers((u) => u.filter((x) => x._id !== id))
        showToast('🗑️ User deleted')
      } else {
        const err = await res.json()
        showToast(`❌ ${err.error ?? 'Failed to delete'}`, false)
      }
    } catch {
      showToast('❌ Network error', false)
    } finally {
      setActing(null)
    }
  }

  const filtered = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || u.role === filter
    return matchSearch && matchFilter
  })

  const counts = {
    all: users.length,
    pending: users.filter((u) => u.role === 'pending').length,
    approved: users.filter((u) => u.role === 'approved').length,
    suspended: users.filter((u) => u.role === 'suspended').length,
    admin: users.filter((u) => u.role === 'admin').length,
  }

  if (status === 'loading') {
    return (
      <div style={{ padding: 60, textAlign: 'center', color: 'var(--muted)' }}>
        Checking access...
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className='topbar'>
        <div>
          <h1 className='page-title'>User Management</h1>
          <p className='page-sub'>
            Approve, suspend or remove registered users
          </p>
        </div>
        <button
          className='btn btn-ghost'
          onClick={() => loadUsers()}
          disabled={loading}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <RefreshCw
            size={14}
            style={{
              animation: loading ? 'spin 0.7s linear infinite' : 'none',
            }}
          />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 12,
          marginBottom: 24,
        }}
      >
        {[
          { label: 'Total Users', value: counts.all, color: '#818cf8' },
          { label: 'Pending', value: counts.pending, color: '#facc15' },
          { label: 'Approved', value: counts.approved, color: '#4ade80' },
          { label: 'Suspended', value: counts.suspended, color: '#f87171' },
        ].map((s) => (
          <div
            key={s.label}
            style={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 16,
              padding: '16px 20px',
            }}
          >
            <div style={{ fontSize: 28, fontWeight: 700, color: s.color }}>
              {s.value}
            </div>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Search + Filter */}
      <div
        style={{
          display: 'flex',
          gap: 12,
          marginBottom: 20,
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search
            size={14}
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--muted)',
            }}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Search by name or email...'
            style={{
              width: '100%',
              padding: '10px 14px 10px 36px',
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              color: 'var(--text)',
              fontSize: 14,
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(['all', 'pending', 'approved', 'suspended', 'admin'] as const).map(
            (f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                  background: filter === f ? 'var(--accent)' : 'var(--card)',
                  color: filter === f ? 'white' : 'var(--muted)',
                  fontSize: 13,
                  cursor: 'pointer',
                  fontWeight: filter === f ? 600 : 400,
                  textTransform: 'capitalize',
                  transition: '.15s',
                }}
              >
                {f} ({counts[f]})
              </button>
            ),
          )}
        </div>
      </div>

      {/* User list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {loading ? (
          <div
            style={{ textAlign: 'center', padding: 48, color: 'var(--muted)' }}
          >
            <RefreshCw
              size={24}
              style={{
                animation: 'spin 0.7s linear infinite',
                display: 'block',
                margin: '0 auto 12px',
              }}
            />
            Loading users...
          </div>
        ) : filtered.length === 0 ? (
          <div
            style={{ textAlign: 'center', padding: 48, color: 'var(--muted)' }}
          >
            <Users size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
            <div>No users found</div>
          </div>
        ) : (
          filtered.map((u) => {
            const rs = ROLE_STYLE[u.role] ?? ROLE_STYLE.pending
            const joined = new Date(u.createdAt).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
            const isActing = (suffix: string) => acting === u._id + suffix

            return (
              <div
                key={u._id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '16px 20px',
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: 16,
                  flexWrap: 'wrap',
                  transition: 'border-color .15s',
                }}
              >
                {/* Avatar */}
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: rs.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 16,
                    fontWeight: 700,
                    color: rs.color,
                    flexShrink: 0,
                  }}
                >
                  {u.name
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 160 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      color: 'var(--text)',
                      fontSize: 15,
                    }}
                  >
                    {u.name}
                  </div>
                  <div
                    style={{
                      color: 'var(--muted)',
                      fontSize: 13,
                      marginTop: 2,
                    }}
                  >
                    {u.email}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      marginTop: 4,
                    }}
                  >
                    <Clock size={11} color='var(--muted)' />
                    <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                      Joined {joined}
                    </span>
                  </div>
                </div>

                {/* Role badge */}
                <span
                  style={{
                    fontSize: 12,
                    padding: '5px 12px',
                    borderRadius: 20,
                    background: rs.bg,
                    color: rs.color,
                    fontWeight: 600,
                  }}
                >
                  {rs.label}
                </span>

                {/* Actions */}
                <div
                  style={{
                    display: 'flex',
                    gap: 8,
                    flexShrink: 0,
                    flexWrap: 'wrap',
                  }}
                >
                  {u.role === 'pending' && (
                    <>
                      <ActionBtn
                        onClick={() =>
                          updateRole(u._id, 'approved', 'approved')
                        }
                        loading={isActing('approved')}
                        bg='rgba(34,197,94,0.15)'
                        border='rgba(34,197,94,0.3)'
                        color='#4ade80'
                        icon={<CheckCircle size={14} />}
                        label='Approve'
                      />
                      <ActionBtn
                        onClick={() =>
                          updateRole(u._id, 'suspended', 'rejected')
                        }
                        loading={isActing('suspended')}
                        bg='rgba(239,68,68,0.08)'
                        border='rgba(239,68,68,0.2)'
                        color='#f87171'
                        icon={<XCircle size={14} />}
                        label='Reject'
                      />
                    </>
                  )}
                  {u.role === 'approved' && (
                    <ActionBtn
                      onClick={() =>
                        updateRole(u._id, 'suspended', 'suspended')
                      }
                      loading={isActing('suspended')}
                      bg='rgba(239,68,68,0.1)'
                      border='rgba(239,68,68,0.3)'
                      color='#f87171'
                      icon={<ShieldOff size={14} />}
                      label='Suspend'
                    />
                  )}
                  {u.role === 'suspended' && (
                    <ActionBtn
                      onClick={() =>
                        updateRole(u._id, 'approved', 'reactivated')
                      }
                      loading={isActing('approved')}
                      bg='rgba(34,197,94,0.1)'
                      border='rgba(34,197,94,0.3)'
                      color='#4ade80'
                      icon={<ShieldCheck size={14} />}
                      label='Reactivate'
                    />
                  )}
                  {u.role !== 'admin' && (
                    <ActionBtn
                      onClick={() => remove(u._id)}
                      loading={isActing('delete')}
                      bg='rgba(239,68,68,0.08)'
                      border='rgba(239,68,68,0.2)'
                      color='#f87171'
                      icon={<Trash2 size={14} />}
                      label=''
                    />
                  )}
                  {u.role === 'admin' && (
                    <span
                      style={{
                        fontSize: 12,
                        color: 'var(--muted)',
                        padding: '8px 14px',
                      }}
                    >
                      No actions
                    </span>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            background: 'var(--card)',
            border: `1px solid ${toast.ok ? 'var(--accent2)' : 'rgba(239,68,68,0.4)'}`,
            borderRadius: 12,
            padding: '12px 20px',
            fontSize: 14,
            color: toast.ok ? 'var(--text)' : '#f87171',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            zIndex: 9999,
            animation: 'fadeUp .3s ease',
          }}
        >
          {toast.msg}
        </div>
      )}
    </div>
  )
}

function ActionBtn({
  onClick,
  loading,
  bg,
  border,
  color,
  icon,
  label,
}: {
  onClick: () => void
  loading: boolean
  bg: string
  border: string
  color: string
  icon: React.ReactNode
  label: string
}) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: label ? 6 : 0,
        padding: label ? '8px 14px' : '8px 10px',
        borderRadius: 10,
        background: bg,
        border: `1px solid ${border}`,
        color,
        cursor: loading ? 'not-allowed' : 'pointer',
        fontSize: 13,
        fontWeight: label ? 600 : 400,
        opacity: loading ? 0.6 : 1,
        transition: '.15s',
        fontFamily: 'inherit',
      }}
    >
      {loading ? (
        <RefreshCw
          size={14}
          style={{ animation: 'spin 0.7s linear infinite' }}
        />
      ) : (
        icon
      )}
      {label}
    </button>
  )
}