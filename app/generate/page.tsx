'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import {
  ArrowLeft,
  Download,
  CheckCircle2,
  FileText,
  File,
  Send,
  X,
  Loader2,
} from 'lucide-react'

type Employee = {
  id: string | number
  name: string
  designation: string
  department: string
  joining_date: string
  salary: string | number
  employee_id: string
  manager?: string
  email?: string
}

type DocType = {
  value: string
  label: string
  sub: string
  icon: string
}

type FormatType = {
  value: string
  label: string
  sub: string
  icon: React.ElementType
}

const EMPLOYEES_COLORS: Record<string, string> = {
  '1': '#6c63ff',
  '2': '#4fd1c5',
  '3': '#f6ad55',
  '4': '#f472b6',
}

const DOC_TYPES: DocType[] = [
  { value: 'offer-letter', label: 'Offer Letter', sub: 'Job offer with terms', icon: 'OL' },
  { value: 'joining-letter', label: 'Joining Letter', sub: 'Confirmation of joining', icon: 'JL' },
  { value: 'experience-letter', label: 'Experience Letter', sub: 'Work experience proof', icon: 'EL' },
  { value: 'internship-certificate', label: 'Internship Cert.', sub: 'Internship completion', icon: 'IC' },
  { value: 'pay-slip', label: 'Pay Slip', sub: 'Monthly salary slip', icon: 'PS' },
  { value: 'invoice', label: 'Invoice', sub: 'Billing invoice', icon: 'IN' },
]

const FORMATS: FormatType[] = [
  { value: 'docx', label: 'DOCX', sub: 'Word document', icon: File },
  { value: 'pdf', label: 'PDF', sub: 'Portable document', icon: FileText },
]

type Step = 'employee' | 'document' | 'format' | 'done'

function GenerateForm() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const [employees, setEmployees] = useState<Employee[]>([])
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null)
  const [selectedDoc, setSelectedDoc] = useState<DocType | null>(null)
  const [selectedFormat, setSelectedFormat] = useState<FormatType>(FORMATS[0])
  const [step, setStep] = useState<Step>('employee')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [companyName, setCompanyName] = useState('HR Team')

  const [lastPdfBase64, setLastPdfBase64] = useState<string | null>(null)
  const [lastFileName, setLastFileName] = useState('')
  const [showEmail, setShowEmail] = useState(false)
  const [emailTo, setEmailTo] = useState('')
  const [emailSubject, setEmailSubject] = useState('')
  const [emailBody, setEmailBody] = useState('')
  const [sendingEmail, setSendingEmail] = useState(false)
  const [emailResult, setEmailResult] = useState<{ ok: boolean; msg: string } | null>(null)

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((s) => {
        if (s?.company?.name) setCompanyName(s.company.name)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    fetch('/api/employees')
      .then((r) => r.json())
      .then((data) => {
        setEmployees(data)
        const empId = searchParams.get('empId')
        if (empId) {
          const found = data.find((e: Employee) => String(e.id) === empId)
          if (found) {
            setSelectedEmp(found)
            setStep('document')
          }
        }
      })
      .catch(() => {})
  }, [searchParams])

  const initials = (name: string) =>
    name
      .split(' ')
      .map((w: string) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()

  const handleGenerate = async () => {
    if (!selectedEmp || !selectedDoc || !selectedFormat) return

    setLoading(true)
    setError('')
    setSuccess(false)
    setLastPdfBase64(null)

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateName: selectedDoc.value,
          employeeData: selectedEmp,
          format: selectedFormat.value,
        }),
      })

      if (!res.ok) {
        const e = await res.json()
        throw new Error(e.error || 'Generation failed')
      }

      const blob = await res.blob()
      const fn = `${selectedDoc.value}-${selectedEmp.name}.${selectedFormat.value}`

      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = fn
      a.click()
      URL.revokeObjectURL(url)

      setSuccess(true)
      setStep('done')
      setLastFileName(fn)

      const reader = new FileReader()
      reader.onload = () => {
        setLastPdfBase64((reader.result as string).split(',')[1])
      }
      reader.readAsDataURL(blob)

      setEmailTo(selectedEmp.email ?? '')
      setEmailSubject(`Your ${selectedDoc.label} - ${new Date().toLocaleDateString('en-IN')}`)
      setEmailBody(
        `Dear ${selectedEmp.name},\n\nPlease find your ${selectedDoc.label} attached.\n\nRegards,\n${companyName}`,
      )

      setTimeout(() => setSuccess(false), 4000)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Generation failed')
    } finally {
      setLoading(false)
    }
  }

  const handleSendEmail = async () => {
    if (!emailTo) {
      setEmailResult({ ok: false, msg: 'Please enter an email address.' })
      return
    }

    setSendingEmail(true)
    setEmailResult(null)

    try {
      const res = await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: emailTo,
          toName: selectedEmp?.name ?? '',
          subject: emailSubject,
          body: emailBody,
          pdfBase64: lastPdfBase64,
          fileName: lastFileName,
        }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error)

      setEmailResult({ ok: true, msg: 'Email sent successfully!' })
      setTimeout(() => setShowEmail(false), 1600)
    } catch (err: unknown) {
      setEmailResult({
        ok: false,
        msg: err instanceof Error ? err.message : 'Email sending failed',
      })
    } finally {
      setSendingEmail(false)
    }
  }

  const stepState = (s: number) => {
    if (s === 1) return step === 'employee' ? 'active' : 'done'
    if (s === 2) return step === 'document' ? 'active' : step === 'format' || step === 'done' ? 'done' : 'idle'
    if (s === 3) return step === 'format' ? 'active' : step === 'done' ? 'done' : 'idle'
    if (s === 4) return step === 'done' ? 'done' : 'idle'
    return 'idle'
  }

  return (
    <div>
      <div className='topbar'>
        <div>
          <button className='back-btn' onClick={() => router.push('/')}>
            <ArrowLeft size={14} /> Back to dashboard
          </button>
          <h1 className='page-title' style={{ marginTop: 10 }}>
            Generate document
          </h1>
          <p className='page-sub'>Select an employee and document type</p>
        </div>
      </div>

      <div className='gen-layout'>
        <div className='gen-left'>
          <div className='gen-panel'>
            <div className='step-row'>
              {[
                { n: 1, label: 'Employee' },
                { n: 2, label: 'Document' },
                { n: 3, label: 'Format' },
                { n: 4, label: 'Generate' },
              ].map(({ n, label }, i) => (
                <div key={n} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                  <div className={`gen-step gen-step-${stepState(n)}`}>
                    <div className='gen-step-num'>
                      {stepState(n) === 'done' ? <CheckCircle2 size={12} /> : n}
                    </div>
                    <span>{label}</span>
                  </div>
                  {i < 3 && (
                    <div className={`gen-step-line ${stepState(n) === 'done' ? 'active' : ''}`} />
                  )}
                </div>
              ))}
            </div>

            <div className='gen-section-label'>Choose employee</div>
            <div className='gen-emp-list'>
              {employees.map((emp) => {
                const color = EMPLOYEES_COLORS[String(emp.id)] ?? '#6c63ff'
                const isSelected = selectedEmp?.id === emp.id

                return (
                  <div
                    key={emp.id}
                    className={`gen-emp-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedEmp(emp)
                      setStep('document')
                    }}
                  >
                    <div className='gen-emp-avatar' style={{ background: color }}>
                      {initials(emp.name)}
                    </div>
                    <div className='gen-emp-info'>
                      <div className='gen-emp-name'>{emp.name}</div>
                      <div className='gen-emp-meta'>
                        {emp.designation} / {emp.department}
                      </div>
                    </div>
                    {isSelected && (
                      <div className='gen-emp-check'>
                        <CheckCircle2 size={14} color='#fff' />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            <div className='gen-section-label' style={{ marginTop: 20 }}>
              Document type
            </div>
            <div className='gen-doc-grid'>
              {DOC_TYPES.map((doc) => (
                <div
                  key={doc.value}
                  className={`gen-doc-chip ${selectedDoc?.value === doc.value ? 'selected' : ''}`}
                  onClick={() => {
                    setSelectedDoc(doc)
                    setStep('format')
                  }}
                >
                  <div className='gen-doc-icon'>{doc.icon}</div>
                  <div>
                    <div className='gen-doc-label'>{doc.label}</div>
                    <div className='gen-doc-sub'>{doc.sub}</div>
                  </div>
                </div>
              ))}
            </div>

            {selectedDoc && (
              <>
                <div className='gen-section-label' style={{ marginTop: 20 }}>
                  Select format
                </div>
                <div className='gen-format-grid'>
                  {FORMATS.map((fmt) => {
                    const isSelected = selectedFormat?.value === fmt.value
                    const Icon = fmt.icon

                    return (
                      <div
                        key={fmt.value}
                        className={`gen-format-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          setSelectedFormat(fmt)
                          setStep('done')
                        }}
                      >
                        <Icon size={20} />
                        <div>
                          <div className='gen-format-label'>{fmt.label}</div>
                          <div className='gen-format-sub'>{fmt.sub}</div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        <div className='gen-right'>
          <div className='gen-preview-panel'>
            {!selectedEmp ? (
              <div className='gen-empty'>
                <div className='gen-empty-icon'>
                  <FileText size={32} />
                </div>
                <div className='gen-empty-title'>No employee selected</div>
                <div className='gen-empty-sub'>Pick an employee to preview their details</div>
              </div>
            ) : (
              <>
                <div className='gen-preview-hero'>
                  <div
                    className='gen-preview-avatar'
                    style={{
                      background: EMPLOYEES_COLORS[String(selectedEmp.id)] ?? '#6c63ff',
                    }}
                  >
                    {initials(selectedEmp.name)}
                  </div>
                  <div>
                    <div className='gen-preview-name'>{selectedEmp.name}</div>
                    <div className='gen-preview-role'>
                      {selectedEmp.designation} / {selectedEmp.department}
                    </div>
                  </div>
                </div>

                <div className='gen-info-grid'>
                  {[
                    { label: 'Employee ID', val: selectedEmp.employee_id },
                    { label: 'Department', val: selectedEmp.department },
                    { label: 'Joining date', val: selectedEmp.joining_date },
                    { label: 'Salary / mo.', val: `Rs. ${Number(selectedEmp.salary).toLocaleString('en-IN')}` },
                    { label: 'Manager', val: selectedEmp.manager },
                    { label: 'Email', val: selectedEmp.email },
                  ].map((row) => (
                    <div key={row.label} className='gen-info-row'>
                      <span className='gen-info-key'>{row.label}</span>
                      <span className='gen-info-val'>{row.val ?? '--'}</span>
                    </div>
                  ))}
                </div>

                {(selectedDoc || selectedFormat) && (
                  <div className='gen-doc-strip'>
                    {selectedDoc && (
                      <div className='gen-strip-item'>
                        <span>{selectedDoc.icon}</span>
                        <span>{selectedDoc.label}</span>
                      </div>
                    )}
                    {selectedFormat && (
                      <>
                        <span className='gen-strip-arrow'>-&gt;</span>
                        <div className='gen-strip-item'>
                          <FileText size={16} />
                          <span>{selectedFormat.label}</span>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {success && (
                  <div className='gen-success'>
                    <CheckCircle2 size={16} />
                    {selectedDoc?.label} ({selectedFormat?.label}) downloaded successfully!
                  </div>
                )}

                {error && <div className='gen-error'>{error}</div>}

                <div className='gen-btn-wrap'>
                  <button
                    className='gen-download-btn'
                    onClick={handleGenerate}
                    disabled={!selectedDoc || !selectedFormat || loading}
                  >
                    {loading ? <span className='gen-spinner' /> : <Download size={16} />}
                    {loading
                      ? 'Generating...'
                      : selectedDoc && selectedFormat
                        ? `Generate ${selectedDoc.label} (${selectedFormat.label})`
                        : 'Select options to generate'}
                  </button>

                  {lastPdfBase64 && (
                    <button className='gen-email-btn' onClick={() => setShowEmail(true)}>
                      <Send size={14} />
                      Send to {selectedEmp.name.split(' ')[0]} by email
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {showEmail && (
        <div className='email-overlay' onClick={() => setShowEmail(false)}>
          <div className='email-modal' onClick={(e) => e.stopPropagation()}>
            <div className='email-modal-head'>
              <div>
                <div className='email-modal-title'>Send Document by Email</div>
                <div className='email-modal-sub'>{lastFileName} will be attached</div>
              </div>
              <button className='email-modal-close' onClick={() => setShowEmail(false)}>
                <X size={16} />
              </button>
            </div>

            <div className='email-modal-body'>
              <div className='email-field'>
                <label className='email-label'>To</label>
                <input
                  className='email-input'
                  type='email'
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  placeholder='employee@company.com'
                />
                {!emailTo && (
                  <div style={{ fontSize: 11, color: '#f6ad55', marginTop: 4 }}>
                    No email on file for this employee. Enter one manually or update their profile.
                  </div>
                )}
              </div>
              <div className='email-field'>
                <label className='email-label'>Subject</label>
                <input
                  className='email-input'
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                />
              </div>
              <div className='email-field'>
                <label className='email-label'>Message</label>
                <textarea
                  className='email-input email-textarea'
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  rows={5}
                />
              </div>

              <div className='email-attachment-tag'>
                <FileText size={12} /> {lastFileName}
              </div>

              {emailResult && (
                <div
                  className={emailResult.ok ? 'gen-success' : 'gen-error'}
                  style={{ margin: 0 }}
                >
                  {emailResult.ok && <CheckCircle2 size={14} />}
                  {emailResult.msg}
                </div>
              )}
            </div>

            <div className='email-modal-footer'>
              <button className='btn btn-ghost' onClick={() => setShowEmail(false)}>
                Cancel
              </button>
              <button
                className='btn btn-primary'
                onClick={handleSendEmail}
                disabled={sendingEmail}
              >
                {sendingEmail ? (
                  <>
                    <Loader2 size={14} style={{ animation: 'spin .7s linear infinite' }} />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send size={14} /> Send Email
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function GeneratePage() {
  return (
    <Suspense>
      <GenerateForm />
    </Suspense>
  )
}
