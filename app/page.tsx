'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowRight,
  FilePlus,
  Users,
  FileCheck,
  LayoutTemplate,
  Clock,
} from 'lucide-react'

type Employee = {
  id: string | number
  name: string
  designation: string
  department: string
  joining_date: string
}

type DocLog = {
  employeeName: string
  docType: string
  format: string
  generatedAt: string
}

const DOC_TYPES = [
  'Offer Letter',
  'Joining Letter',
  'Experience Letter',
  'Internship Certificate',
  'Pay Slip',
  'Invoice',
]

const DEPT_COLORS: Record<string, string> = {
  Engineering: 'badge-eng',
  'Human Resources': 'badge-hr',
  Design: 'badge-des',
  Finance: 'badge-fin',
  Marketing: 'badge-mkt',
}

const DOC_COLORS: Record<string, string> = {
  'offer-letter': 'badge-eng',
  'joining-letter': 'badge-hr',
  'experience-letter': 'badge-fin',
  'internship-certificate': 'badge-des',
  'pay-slip': 'badge-mkt',
  invoice: 'badge-default',
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function formatDocType(docType: string) {
  return docType
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${days}d ago`
}

export default function Dashboard() {
  const router = useRouter()
  const [employees, setEmployees] = useState<Employee[]>([])
  const [hrName, setHrName] = useState('')
  const [docsCount, setDocsCount] = useState<number | null>(null)
  const [recentDocs, setRecentDocs] = useState<DocLog[]>([])
  const [loading, setLoading] = useState(true)
  const [docsLoading, setDocsLoading] = useState(true)

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((s) => setHrName(s.profile?.name?.split(' ')[0] ?? ''))
      .catch(() => {})

    fetch('/api/employees')
      .then((r) => r.json())
      .then((data) => {
        setEmployees(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))

    fetch('/api/docs/count')
      .then((r) => r.json())
      .then((d) => {
        setDocsCount(d.total ?? 0)
        setRecentDocs(d.recent ?? [])
        setDocsLoading(false)
      })
      .catch(() => {
        setDocsCount(0)
        setDocsLoading(false)
      })
  }, [])

  return (
    <div>
      <div className='topbar'>
        <div>
          <h1 className='page-title'>
            {getGreeting()}
            {hrName ? `, ${hrName}` : ''}
          </h1>
          <p className='page-sub'>
            Track employees, templates, and document output in one place.
          </p>
        </div>
        <button
          className='btn btn-primary'
          onClick={() => router.push('/generate')}
        >
          <FilePlus size={15} /> New Document
        </button>
      </div>

      <div className='stats-grid'>
        <StatCard
          icon={<Users size={20} />}
          color='purple'
          value={loading ? '--' : employees.length}
          label='Total employees'
        />
        <StatCard
          icon={<FileCheck size={20} />}
          color='teal'
          value={docsCount === null ? '--' : docsCount}
          label='Docs generated'
        />
        <StatCard
          icon={<LayoutTemplate size={20} />}
          color='amber'
          value={DOC_TYPES.length}
          label='Document types'
        />
      </div>

      {/* Recent Documents from MongoDB */}
      <div className='section-title' style={{ marginTop: 28 }}>
        Recent documents
      </div>
      <div className='table-card'>
        {docsLoading ? (
          <div className='table-empty'>Loading recent docs...</div>
        ) : recentDocs.length === 0 ? (
          <div className='table-empty'>No documents generated yet.</div>
        ) : (
          <div className='table-scroll'>
            <table className='emp-table'>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Document Type</th>
                  <th>Format</th>
                  <th>Generated</th>
                </tr>
              </thead>
              <tbody>
                {recentDocs.map((doc, i) => (
                  <tr key={i}>
                    <td className='emp-name'>{doc.employeeName || '—'}</td>
                    <td>
                      <span
                        className={`badge ${DOC_COLORS[doc.docType] ?? 'badge-default'}`}
                      >
                        {formatDocType(doc.docType)}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${doc.format === 'pdf' ? 'badge-fin' : 'badge-eng'}`}
                      >
                        {doc.format?.toUpperCase()}
                      </span>
                    </td>
                    <td
                      className='text-muted'
                      style={{ display: 'flex', alignItems: 'center', gap: 4 }}
                    >
                      <Clock size={12} />
                      {timeAgo(doc.generatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Employees */}
      <div className='section-title' style={{ marginTop: 28 }}>
        Recent employees
      </div>
      <div className='table-card'>
        {loading ? (
          <div className='table-empty'>Loading employees...</div>
        ) : employees.length === 0 ? (
          <div className='table-empty'>
            No employees found. Add data to employees.xlsx
          </div>
        ) : (
          <div className='table-scroll'>
            <table className='emp-table'>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Designation</th>
                  <th>Department</th>
                  <th>Joined</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {employees.slice(0, 5).map((emp, i) => (
                  <tr key={i}>
                    <td className='emp-name'>{emp.name}</td>
                    <td>{emp.designation}</td>
                    <td>
                      <span
                        className={`badge ${DEPT_COLORS[emp.department] ?? 'badge-default'}`}
                      >
                        {emp.department}
                      </span>
                    </td>
                    <td className='text-muted'>{emp.joining_date}</td>
                    <td>
                      <button
                        className='link-btn'
                        onClick={() => router.push(`/generate?empId=${emp.id}`)}
                      >
                        Generate <ArrowRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className='section-title' style={{ marginTop: 28 }}>
        Available document types
      </div>
      <div className='doc-tags'>
        {DOC_TYPES.map((d) => (
          <span key={d} className='doc-tag'>
            {d}
          </span>
        ))}
      </div>
    </div>
  )
}

function StatCard({
  icon,
  color,
  value,
  label,
}: {
  icon: React.ReactNode
  color: 'purple' | 'teal' | 'amber'
  value: string | number
  label: string
}) {
  return (
    <div className='stat-card'>
      <div className={`stat-icon stat-icon-${color}`}>{icon}</div>
      <div className='stat-value'>{value}</div>
      <div className='stat-label'>{label}</div>
    </div>
  )
}
