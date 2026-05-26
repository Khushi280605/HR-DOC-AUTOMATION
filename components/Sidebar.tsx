'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  ChevronRight,
  Menu,
  PanelLeftClose,
  LayoutDashboard,
  FilePlus,
  Users,
  Building2,
  X,
  LogOut,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { signOut } from 'next-auth/react'

const mainLinks = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/generate', label: 'Generate Doc', icon: FilePlus },
  { href: '/employees', label: 'Employees', icon: Users },
]

const settingLinks = [{ href: '/settings', label: 'Company', icon: Building2 }]

export default function Sidebar() {
  const path = usePathname()
  const [profile, setProfile] = useState({ name: '--', designation: '--' })
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((s) => {
        if (s.profile) {
          setProfile({
            name: s.profile.name || 'Name',
            designation: s.profile.designation || 'Designation',
          })
        }
      })
      .catch(() => {})
  }, [])

  const initials = profile.name
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <>
      <header className='mobile-header'>
        <button
          className='mobile-menu-btn'
          onClick={() => setIsOpen(true)}
          aria-label='Open navigation'
        >
          <Menu size={18} />
        </button>
        <Link href='/' className='mobile-brand'>
          <span className='mobile-brand-mark'>HR</span>Docs
        </Link>
        <Link href='/generate' className='mobile-quick-action'>
          <FilePlus size={16} />
        </Link>
      </header>

      <div
        className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(false)}
        aria-hidden='true'
      />

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className='sidebar-head'>
          <Link href='/' className='sidebar-logo'>
            HR<span>Docs</span>
          </Link>
          <button
            className='sidebar-close'
            onClick={() => setIsOpen(false)}
            aria-label='Close navigation'
          >
            <X size={18} />
          </button>
        </div>

        <div className='nav-label'>Main</div>
        {mainLinks.map((link) => (
          <NavItem
            key={link.href}
            {...link}
            active={path === link.href}
            onNavigate={() => setIsOpen(false)}
          />
        ))}

        <div className='nav-label'>Settings</div>
        {settingLinks.map((link) => (
          <NavItem
            key={link.href}
            {...link}
            active={path.startsWith('/settings')}
            onNavigate={() => setIsOpen(false)}
          />
        ))}

        <div className='sidebar-footer'>
          <div className='user-avatar'>{initials}</div>
          <div className='sidebar-user-copy'>
            <div className='user-name'>{profile.name}</div>
            <div className='user-role'>{profile.designation}</div>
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
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#f87171')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--muted)')}
          >
            <LogOut size={15} />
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
}: {
  href: string
  label: string
  icon: React.ElementType
  active: boolean
  onNavigate: () => void
}) {
  return (
    <Link
      href={href}
      className={`nav-item ${active ? 'active' : ''}`}
      onClick={onNavigate}
    >
      <Icon size={16} />
      <span>{label}</span>
      <ChevronRight size={14} className='nav-item-arrow' />
    </Link>
  )
}
