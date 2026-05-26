'use client'
import { useEffect, useState } from 'react'

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([])

  useEffect(() => {
    fetch('/api/admin/users')
      .then((r) => r.json())
      .then(setUsers)
  }, [])

  const approve = async (id: string) => {
    await fetch('/api/admin/users', {
      method: 'PATCH',
      body: JSON.stringify({ id, role: 'approved' }),
      headers: { 'Content-Type': 'application/json' },
    })
    setUsers((u) =>
      u.map((x) => (x._id === id ? { ...x, role: 'approved' } : x)),
    )
  }

  const remove = async (id: string) => {
    await fetch('/api/admin/users', {
      method: 'DELETE',
      body: JSON.stringify({ id }),
      headers: { 'Content-Type': 'application/json' },
    })
    setUsers((u) => u.filter((x) => x._id !== id))
  }

  return (
    <div style={{ padding: 32 }}>
      <h2 style={{ color: 'var(--text)', marginBottom: 24 }}>
        User Management
      </h2>
      {users.map((u) => (
        <div
          key={u._id}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 20px',
            background: 'var(--card)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            marginBottom: 12,
          }}
        >
          <div>
            <div style={{ color: 'var(--text)', fontWeight: 600 }}>
              {u.name}
            </div>
            <div style={{ color: 'var(--muted)', fontSize: 13 }}>{u.email}</div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span
              style={{
                fontSize: 12,
                padding: '4px 10px',
                borderRadius: 20,
                background:
                  u.role === 'admin'
                    ? 'rgba(99,102,241,0.15)'
                    : u.role === 'approved'
                      ? 'rgba(34,197,94,0.15)'
                      : 'rgba(234,179,8,0.15)',
                color:
                  u.role === 'admin'
                    ? '#818cf8'
                    : u.role === 'approved'
                      ? '#4ade80'
                      : '#facc15',
              }}
            >
              {u.role}
            </span>
            {u.role === 'pending' && (
              <button
                onClick={() => approve(u._id)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 8,
                  background: 'var(--accent)',
                  border: 'none',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: 13,
                }}
              >
                Approve
              </button>
            )}
            {u.role !== 'admin' && (
              <button
                onClick={() => remove(u._id)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 8,
                  background: 'rgba(239,68,68,0.15)',
                  border: 'none',
                  color: '#f87171',
                  cursor: 'pointer',
                  fontSize: 13,
                }}
              >
                Remove
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
