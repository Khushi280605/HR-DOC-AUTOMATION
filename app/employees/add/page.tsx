'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Save } from 'lucide-react'

const fields = [
  { key: 'name', label: 'Full Name', placeholder: 'Rahul Sharma', type: 'text' },
  { key: 'email', label: 'Email', placeholder: 'rahul@company.com', type: 'email' },
  { key: 'employee_id', label: 'Employee ID', placeholder: 'EMP004', type: 'text' },
  { key: 'designation', label: 'Designation', placeholder: 'Software Engineer', type: 'text' },
  { key: 'department', label: 'Department', placeholder: 'Engineering', type: 'text' },
  { key: 'joining_date', label: 'Joining Date', placeholder: '01-Jan-2024', type: 'text' },
  { key: 'salary', label: 'Monthly Salary (INR)', placeholder: '50000', type: 'number' },
  { key: 'manager', label: 'Reporting Manager', placeholder: 'Amit Kumar', type: 'text' },
]

export default function AddEmployeePage() {
  const router = useRouter()
  const [form, setForm] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<{ msg: string; ok: boolean } | null>(null)

  const handleSave = async () => {
    const missing = fields.filter((f) => !form[f.key]?.trim())
    if (missing.length) {
      setStatus({
        msg: `Please fill: ${missing.map((f) => f.label).join(', ')}`,
        ok: false,
      })
      return
    }

    setSaving(true)
    const res = await fetch('/api/employees/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setSaving(false)

    if (res.ok) {
      setStatus({ msg: 'Employee added successfully!', ok: true })
      setTimeout(() => router.push('/employees'), 1200)
      return
    }

    const e = await res.json()
    setStatus({ msg: e.error, ok: false })
  }

  return (
    <div>
      <div className='topbar'>
        <div>
          <button className='back-btn' onClick={() => router.push('/employees')}>
            <ArrowLeft size={14} /> Back to employees
          </button>
          <h1 className='page-title' style={{ marginTop: 10 }}>
            Add Employee
          </h1>
          <p className='page-sub'>Fill in the details below</p>
        </div>
      </div>

      <div className='form-card'>
        <div className='form-grid'>
          {fields.map((f) => (
            <div key={f.key} className='form-group'>
              <label className='form-label'>{f.label}</label>
              <input
                className='form-input'
                type={f.type}
                placeholder={f.placeholder}
                value={form[f.key] ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, [f.key]: e.target.value }))
                }
              />
            </div>
          ))}
        </div>

        {status && (
          <div
            className={status.ok ? 'gen-success' : 'gen-error'}
            style={{ margin: '0 0 16px' }}
          >
            {status.msg}
          </div>
        )}

        <button
          className='btn btn-primary'
          style={{ width: '100%', justifyContent: 'center', padding: '13px' }}
          onClick={handleSave}
          disabled={saving}
        >
          <Save size={15} />
          {saving ? 'Saving...' : 'Save Employee'}
        </button>
      </div>
    </div>
  )
}
