'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  ChevronRight,
  Menu,
  LayoutDashboard,
  FilePlus,
  Users,
  X,
  LogOut,
  ShieldCheck,
  Settings,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { signOut, useSession } from 'next-auth/react'

const mainLinks = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/generate', label: 'Generate Doc', icon: FilePlus },
  { href: '/employees', label: 'Employees', icon: Users },
]

const settingLinks = [{ href: '/settings', label: 'Settings', icon: Settings }]

const adminLinks = [
  { href: '/admin/users', label: 'User Management', icon: ShieldCheck },
]

export default function Sidebar() {
  const path = usePathname()
  const { data: session } = useSession()
  const [profile, setProfile] = useState({ name: '', designation: '' })
  const [isOpen, setIsOpen] = useState(false)

  const role = (session?.user as any)?.role
  const isAdmin = role === 'admin'

  useEffect(() => {
    fetch('/api/user/profile')
      .then((r) => r.json())
      .then((data) => {
        setProfile({
          name: data.name || '',
          designation: data.role || '',
        })
      })
      .catch(() => {})
  }, [])

  const initials =
    profile.name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((w: string) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?'

  return (
    <>
      {/* Mobile header */}
      <header className='mobile-header'>
        <button
          className='mobile-menu-btn'
          onClick={() => setIsOpen(true)}
          aria-label='Open navigation'
        >
          <Menu size={18} />
        </button>
        <Link href='/' className='mobile-brand'>
          <span className='mobile-brand-mark'>Ant</span>Docs
        </Link>
        <Link href='/generate' className='mobile-quick-action'>
          <FilePlus size={16} />
        </Link>
      </header>

      {/* Overlay */}
      <div
        className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(false)}
        aria-hidden='true'
      />

      {/* Sidebar */}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className='sidebar-head'>
          <Link href='/' className='sidebar-logo'>
            Ant<span>Docs</span>
          </Link>
          <button
            className='sidebar-close'
            onClick={() => setIsOpen(false)}
            aria-label='Close navigation'
          >
            <X size={18} />
          </button>
        </div>

        {/* Main */}
        <div className='nav-label'>Main</div>
        {mainLinks.map((link) => (
          <NavItem
            key={link.href}
            {...link}
            active={path === link.href}
            onNavigate={() => setIsOpen(false)}
          />
        ))}

        {/* Settings */}
        <div className='nav-label'>Settings</div>
        {settingLinks.map((link) => (
          <NavItem
            key={link.label}
            {...link}
            active={path === link.href}
            onNavigate={() => setIsOpen(false)}
          />
        ))}

        {/* Admin — only visible to admin role */}
        {isAdmin && (
          <>
            <div className='nav-label nav-label-admin'>Administration</div>
            {adminLinks.map((link) => (
              <NavItem
                key={link.href}
                {...link}
                active={path.startsWith('/admin')}
                onNavigate={() => setIsOpen(false)}
                admin
              />
            ))}
          </>
        )}

        {/* Footer */}
        <div className='sidebar-footer'>
          <div className='user-avatar'>{initials}</div>
          <div className='sidebar-user-copy'>
            <div className='user-name'>{profile.name}</div>
            <div
              className='user-role'
              style={{ color: isAdmin ? 'var(--warn)' : 'var(--muted)' }}
            >
              {isAdmin ? '⚡ Admin' : profile.designation}
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            title='Sign out'
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--muted)',
              display: 'flex',
              alignItems: 'center',
              padding: '4px',
              borderRadius: '6px',
              transition: 'color 0.2s',
              marginLeft: 'auto',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#f87171')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--muted)')}
          >
            <LogOut size={20} />
          </button>
        </div>
      </aside>
    </>
  )
}

function NavItem({
  href,
  label,
  icon: Icon,
  active,
  onNavigate,
  admin,
}: {
  href: string
  label: string
  icon: React.ElementType
  active: boolean
  onNavigate: () => void
  admin?: boolean
}) {
  return (
    <Link
      href={href}
      className={`nav-item ${active ? 'active' : ''} ${admin ? 'nav-item-admin' : ''}`}
      onClick={onNavigate}
    >
      <Icon size={16} />
      <span>{label}</span>
      <ChevronRight size={14} className='nav-item-arrow' />
    </Link>
  )
}