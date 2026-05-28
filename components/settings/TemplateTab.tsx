'use client'
import React, { useState, useEffect } from 'react'
import {
  Upload,
  Trash2,
  Plus,
  Copy,
  Check,
  FileText,
  Eye,
  Loader2,
} from 'lucide-react'

type TemplateItem = {
  value: string
  name: string
  exists: boolean
  updatedAt?: string
  size?: string
}

type TemplatesTabProps = {
  templates: TemplateItem[]
  onSave: (updated: TemplateItem[], successMessage?: string) => void
  saving: boolean
}

const AVAILABLE_PLACEHOLDERS = [
  'name',
  'employee_id',
  'designation',
  'department',
  'joining_date',
  'leaving_date',
  'manager',
  'email',
  'salary',
  'annual_salary',
  'basic',
  'hra',
  'allowances',
  'pf',
  'tax',
  'net_salary',
  'total_deductions',
  'company_name',
  'company_address',
  'today',
  'month',
  'year',
  'tenure',
]

export default function TemplatesTab({
  templates = [],
  onSave,
  saving,
}: TemplatesTabProps) {
  const [list, setList] = useState<TemplateItem[]>(templates || [])
  const [newTemplateName, setNewTemplateName] = useState('')
  const [copiedTag, setCopiedTag] = useState<string | null>(null)
  const [uploadingKey, setUploadingKey] = useState<string | null>(null)

  useEffect(() => {
    if (templates) {
      setList(templates)
    }
  }, [templates])

  const handleCopy = (tag: string) => {
    navigator.clipboard.writeText(`{{${tag}}}`)
    setCopiedTag(tag)
    setTimeout(() => setCopiedTag(null), 2000)
  }

  const handleAddTemplate = () => {
    if (!newTemplateName.trim()) return

    const cleanValue = newTemplateName.trim().toLowerCase().replace(/\s+/g, '-')

    if (list.some((t) => t.value === cleanValue)) {
      alert(
        'A document template with this filename key descriptor already exists.',
      )
      return
    }

    const newItem: TemplateItem = {
      value: cleanValue,
      name: newTemplateName.trim(),
      exists: false,
    }

    const updated = [...list, newItem]
    setList(updated)
    onSave(updated, `➕ Template type "${newItem.name}" added successfully!`)
    setNewTemplateName('')
  }

  const handleTemplateUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    valueKey: string,
  ) => {
    const file = e.target.files?.[0]
    if (!file) return

    const isDocx =
      file.name.endsWith('.docx') ||
      file.type ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

    if (!isDocx) {
      alert(
        '❌ Invalid format! Only Microsoft Word (.docx) templates are supported.',
      )
      e.target.value = ''
      return
    }

    setUploadingKey(valueKey)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('filenameKey', valueKey)

      const response = await fetch('/api/templates', {
        method: 'POST',
        body: formData,
      })

      const resData = await response.json()
      if (!response.ok)
        throw new Error(
          resData.error || 'Cloud saving routine rejected upload.',
        )

      let uploadedName = ''
      const updated = list.map((item) => {
        if (item.value === valueKey) {
          uploadedName = item.name
          return {
            ...item,
            exists: true,
            updatedAt: new Date().toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }),
            size: `${(file.size / 1024).toFixed(1)} KB`,
          }
        }
        return item
      })

      setList(updated)
      onSave(
        updated,
        `📤 Template file for "${uploadedName}" uploaded online successfully!`,
      )
    } catch (err: any) {
      alert(err.message || '❌ Cloud storage delivery dropped.')
    } finally {
      setUploadingKey(null)
      e.target.value = ''
    }
  }

  const handleViewTemplate = (valueKey: string) => {
    window.open(`/api/templates?key=${valueKey}`, '_blank')
  }

  const deleteTemplate = (valueKey: string) => {
    const itemToDelete = list.find((item) => item.value === valueKey)
    if (!itemToDelete) return

    const updated = list.filter((item) => item.value !== valueKey)
    setList(updated)
    onSave(updated, `🗑️ Template "${itemToDelete.name}" deleted successfully!`)
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        marginTop: '20px',
      }}
    >
      <div className='set-card'>
        <div className='set-card-title'>Templates</div>
        <div className='set-card-sub'>
          Upload and manage document templates online
        </div>

        <div style={{ display: 'flex', gap: '10px', margin: '20px 0 15px 0' }}>
          <input
            type='text'
            placeholder='Enter template name (e.g., Offer Letter)'
            value={newTemplateName}
            onChange={(e) => setNewTemplateName(e.target.value)}
            style={{
              flex: 1,
              padding: '10px 14px',
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              color: 'var(--text)',
              fontSize: '14px',
            }}
          />
          <button
            type='button'
            className='btn btn-primary'
            onClick={handleAddTemplate}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '0 16px',
              background: 'var(--accent)',
              border: 'none',
              borderRadius: '6px',
              color: '#fff',
              cursor: 'pointer',
              fontWeight: '500',
            }}
          >
            <Plus size={16} /> Add Type
          </button>
        </div>

        <div className='set-template-list'>
          {list.length === 0 ? (
            <div
              style={{
                color: 'var(--muted)',
                textAlign: 'center',
                padding: '20px 0',
                fontSize: '13px',
              }}
            >
              No document templates configured. Create one above.
            </div>
          ) : (
            list.map((t) => (
              <div key={t.value} className='set-template-row'>
                <div className='set-t-icon'>
                  <FileText size={16} color='var(--muted)' />
                </div>
                <div className='set-t-info'>
                  <div className='set-t-name'>{t.name}</div>
                  <div className='set-t-meta'>
                    {t.exists
                      ? `Saved online ${t.updatedAt} - ${t.size}`
                      : 'Not uploaded yet'}
                  </div>
                </div>
                <span
                  className={`badge ${t.exists ? 'badge-ok' : 'badge-miss'}`}
                >
                  {t.exists ? 'Active' : 'Missing'}
                </span>
                <div className='set-t-actions'>
                  {t.exists && (
                    <button
                      type='button'
                      className='t-action-btn'
                      title='View / Download current file'
                      onClick={() => handleViewTemplate(t.value)}
                    >
                      <Eye size={13} />
                    </button>
                  )}

                  <label className='t-action-btn' title='Upload .docx file'>
                    {uploadingKey === t.value ? (
                      <Loader2
                        size={13}
                        style={{ animation: 'spin 1s linear infinite' }}
                      />
                    ) : (
                      <>
                        <input
                          type='file'
                          accept='.docx'
                          style={{ display: 'none' }}
                          disabled={uploadingKey !== null}
                          onChange={(e) => handleTemplateUpload(e, t.value)}
                        />
                        <Upload size={13} />
                      </>
                    )}
                  </label>

                  <button
                    type='button'
                    className='t-action-btn danger'
                    title='Delete template type'
                    onClick={() => deleteTemplate(t.value)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className='set-card'>
        <div className='set-card-title'>Template Placeholders Reference</div>
        <div className='set-card-sub'>
          Click any badge container below to copy the code tag snippet directly
          into your template.
        </div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            marginTop: '16px',
            padding: '16px',
            background: 'rgba(0,0,0,0.15)',
            borderRadius: '8px',
            border: '1px solid var(--border)',
          }}
        >
          {AVAILABLE_PLACEHOLDERS.map((tag) => {
            const isCopied = copiedTag === tag
            return (
              <button
                key={tag}
                type='button'
                onClick={() => handleCopy(tag)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  background: isCopied
                    ? 'var(--accent-strong, #355df5)'
                    : 'var(--card2, rgba(30, 41, 59, 0.72))',
                  border: '1px solid var(--border)',
                  borderRadius: '4px',
                  color: '#fff',
                  cursor: 'pointer',
                  fontFamily: 'monospace',
                  fontSize: '12px',
                  transition: 'all 0.15s ease',
                }}
              >
                <span>{`{{${tag}}}`}</span>
                {isCopied ? (
                  <Check size={12} color='#4ade80' />
                ) : (
                  <Copy size={11} style={{ opacity: 0.6 }} />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}