'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Search, FilePlus } from 'lucide-react'
import '../globals.css'

type Employee = {
  id: string | number
  name: string
  designation: string
  department: string
  joining_date: string
  salary: string | number
  employee_id: string
}

const DEPT_COLORS: Record<string, string> = {
  Engineering: 'badge-eng',
  'Human Resources': 'badge-hr',
  Design: 'badge-des',
  Finance: 'badge-fin',
  Marketing: 'badge-mkt',
}

const EMP_COLORS = [
  '#6c63ff',
  '#4fd1c5',
  '#f6ad55',
  '#f472b6',
  '#68d391',
  '#63b3ed',
]

export default function EmployeesPage() {
  const router = useRouter()
  const [employees, setEmployees] = useState<Employee[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/employees')
      .then((r) => r.json())
      .then((d) => {
        setEmployees(d)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const initials = (name: string) =>
    name
      .split(' ')
      .map((w: string) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()

  const filtered = employees.filter(
    (e) =>
      e.name?.toLowerCase().includes(search.toLowerCase()) ||
      e.designation?.toLowerCase().includes(search.toLowerCase()) ||
      e.department?.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div>
      <div className='topbar'>
        <div>
          <h1 className='page-title'>Employees</h1>
          <p className='page-sub'>{employees.length} total employees</p>
        </div>
        <button
          className='btn btn-primary'
          onClick={() => router.push('/employees/add')}
        >
          <Plus size={15} /> Add Employee
        </button>
      </div>

      <div className='search-wrap'>
        <Search size={15} className='search-icon' />
        <input
          className='search-input'
          placeholder='Search by name, designation, department...'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className='table-empty'>Loading...</div>
      ) : (
        <div className='emp-card-grid'>
          {filtered.map((emp, i) => {
            const color = EMP_COLORS[i % EMP_COLORS.length]
            return (
              <div key={emp.id} className='emp-card'>
                <div className='emp-card-top'>
                  <div className='emp-card-avatar' style={{ background: color }}>
                    {initials(emp.name)}
                  </div>
                  <div>
                    <div className='emp-card-name'>{emp.name}</div>
                    <div className='emp-card-role'>{emp.designation}</div>
                  </div>
                </div>

                <div className='emp-card-rows'>
                  <div className='emp-card-row'>
                    <span className='emp-card-key'>ID</span>
                    <span className='emp-card-val'>{emp.employee_id}</span>
                  </div>
                  <div className='emp-card-row'>
                    <span className='emp-card-key'>Department</span>
                    <span
                      className={`badge ${DEPT_COLORS[emp.department] ?? 'badge-default'}`}
                    >
                      {emp.department}
                    </span>
                  </div>
                  <div className='emp-card-row'>
                    <span className='emp-card-key'>Joined</span>
                    <span className='emp-card-val'>{emp.joining_date}</span>
                  </div>
                  <div className='emp-card-row'>
                    <span className='emp-card-key'>Salary</span>
                    <span className='emp-card-val'>
                      Rs. {Number(emp.salary).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className='emp-card-actions'>
                  <button
                    className='btn btn-ghost'
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => router.push(`/generate?empId=${emp.id}`)}
                  >
                    <FilePlus size={13} /> Generate Doc
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
