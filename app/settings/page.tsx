'use client'
import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Building2, User, Mail, Lock, LayoutTemplate } from 'lucide-react'

import CompanyTab from '@/components/settings/CompanyTab'
import HrProfileTab from '@/components/settings/HrProfileTab'
import SmtpTab from '@/components/settings/SmtpTab'
import AccountTab from '@/components/settings/AccountTab'
import TemplatesTab from '@/components/settings/TemplateTab'

type Tab = 'company' | 'profile' | 'smtp' | 'account' | 'templates'

type Settings = {
  company: Record<string, string>
  profile: Record<string, string>
  smtp: Record<string, string>
  notifications: Record<string, boolean>
  templates: Array<{
    value: string
    name: string
    exists: boolean
    updatedAt?: string
    size?: string
  }>
}

const EMPTY: Settings = {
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
  templates: [], // Safely initialized as empty array
}

const TABS = [
  { id: 'company', label: 'Company', icon: Building2 },
  { id: 'profile', label: 'HR Profile', icon: User },
  { id: 'smtp', label: 'Email/SMTP', icon: Mail },
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'account', label: 'Account', icon: Lock },
]

function SettingsInner() {
  const searchParams = useSearchParams()
  const [tab, setTab] = useState<Tab>(
    (searchParams.get('tab') as Tab) ?? 'company',
  )
  const [settings, setSettings] = useState<Settings>(EMPTY)
  const [saved, setSaved] = useState<Settings>(EMPTY)
  const [loaded, setLoaded] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => {
        const fetched: Settings = {
          company: { ...EMPTY.company, ...(data.company ?? {}) },
          profile: { ...EMPTY.profile, ...(data.profile ?? {}) },
          smtp: { ...EMPTY.smtp, ...(data.smtp ?? {}) },
          notifications: data.notifications ?? {},
          templates: Array.isArray(data.templates) ? data.templates : [],
        }
        setSettings(fetched)
        setSaved(fetched)
        setLoaded(true)
      })
      .catch(() => setLoaded(true))
  }, [])

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }
  const handleSave = async (
    explicitSettings?: Settings,
    customSuccessMessage?: string,
  ) => {
    setSaving(true)
    const payload = explicitSettings || settings
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error('Save failed')
      setSettings(payload)
      setSaved(payload)
      showToast(customSuccessMessage || '✅ Changes saved successfully!')
    } catch {
      showToast('❌ Failed to save. Try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    setSettings(saved)
    showToast('Reset to saved values')
  }

  const updateCompany = (key: string, val: string) =>
    setSettings((s) => ({ ...s, company: { ...s.company, [key]: val } }))

  const updateProfile = (key: string, val: string) =>
    setSettings((s) => ({ ...s, profile: { ...s.profile, [key]: val } }))

  const updateSmtp = (key: string, val: string) =>
    setSettings((s) => ({ ...s, smtp: { ...s.smtp, [key]: val } }))

  if (!loaded)
    return <div className='settings-loading'>Loading settings...</div>

  return (
    <div>
      <div className='topbar'>
        <div>
          <h1 className='page-title'>Settings</h1>
          <p className='page-sub'>
            Company info, HR profile, templates and email configurations
          </p>
        </div>
      </div>

      <div className='set-tabs'>
        {TABS.map((t) => (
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
        <CompanyTab
          company={settings.company as any}
          onChange={updateCompany}
          onSave={() => handleSave()}
          onReset={handleReset}
          saving={saving}
          showToast={showToast}
        />
      )}

      {tab === 'profile' && (
        <HrProfileTab
          profile={settings.profile as any}
          onChange={updateProfile}
          onSave={() => handleSave()}
          saving={saving}
        />
      )}

      {tab === 'smtp' && (
        <SmtpTab
          smtp={settings.smtp as any}
          onChange={updateSmtp}
          onSave={() => handleSave()}
          saving={saving}
        />
      )}

      {tab === 'templates' && (
        <TemplatesTab
          templates={settings.templates}
          onSave={(updatedTemplates, message) => {
            const nextSettings = { ...settings, templates: updatedTemplates }
            handleSave(nextSettings, message)
          }}
          saving={saving}
        />
      )}

      {tab === 'account' && <AccountTab showToast={showToast} />}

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