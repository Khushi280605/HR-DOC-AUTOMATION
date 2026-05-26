import fs from 'fs'
import path from 'path'
import * as XLSX from 'xlsx'
import { google } from 'googleapis'

export type EmployeeRecord = {
  id: number
  name: string
  email: string
  employee_id: string
  designation: string
  department: string
  joining_date: string
  salary: string | number
  manager: string
}

const LOCAL_FILE_PATH = path.join(process.cwd(), 'data', 'employees.xlsx')
const DEFAULT_SPREADSHEET_ID = '1Pak9UbWO7tap9MM6YQn_ukP0QYTAS5wG5FqW1Gud-IQ'
const DEFAULT_SHEET_NAME = 'Sheet1'

const EMPLOYEE_HEADERS = [
  'id',
  'name',
  'email',
  'employee_id',
  'designation',
  'department',
  'joining_date',
  'salary',
  'manager',
] as const

function normalizeHeader(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, '_')
}

function employeeToRow(
  employee: EmployeeRecord,
  headers: readonly string[] = EMPLOYEE_HEADERS,
) {
  return headers.map((header) => {
    const key = normalizeHeader(header) as keyof EmployeeRecord
    const value = employee[key]
    return value == null ? '' : String(value)
  })
}

function normalizeEmployee(raw: Record<string, unknown>, index: number) {
  const normalizedEntries = Object.entries(raw).map(([key, value]) => [
    normalizeHeader(key),
    value,
  ])
  const normalized = Object.fromEntries(normalizedEntries) as Record<
    string,
    unknown
  >

  return {
    id: Number(normalized.id) || index + 1,
    name: String(normalized.name ?? ''),
    email: String(normalized.email ?? ''),
    employee_id: String(
      normalized.employee_id ??
        normalized.employeeid ??
        normalized.emp_id ??
        '',
    ),
    designation: String(normalized.designation ?? ''),
    department: String(normalized.department ?? ''),
    joining_date: String(
      normalized.joining_date ?? normalized.joiningdate ?? '',
    ),
    salary: String(normalized.salary ?? ''),
    manager: String(normalized.manager ?? ''),
  } satisfies EmployeeRecord
}

function getGoogleSheetsConfig() {
  const clientEmail = process.env.GOOGLE_SHEETS_CLIENT_EMAIL
  const privateKey = process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(
    /\\n/g,
    '\n',
  )
  const spreadsheetId =
    process.env.GOOGLE_SHEETS_SPREADSHEET_ID || DEFAULT_SPREADSHEET_ID
  const sheetName = process.env.GOOGLE_SHEETS_SHEET_NAME || DEFAULT_SHEET_NAME

  if (!clientEmail || !privateKey) return null

  return {
    clientEmail,
    privateKey,
    spreadsheetId,
    sheetName,
  }
}

function getLocalWriteErrorMessage(err: unknown) {
  if (
    err &&
    typeof err === 'object' &&
    'code' in err &&
    (err as { code?: string }).code === 'EROFS'
  ) {
    return 'Local employee storage is read-only in this environment. Configure Google Sheets environment variables in deployment settings to enable online editing.'
  }

  return err instanceof Error ? err.message : 'Failed to write local employee data'
}

async function getSheetsClient() {
  const config = getGoogleSheetsConfig()
  if (!config) return null

  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: config.clientEmail,
      private_key: config.privateKey,
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })

  return {
    config,
    sheets: google.sheets({ version: 'v4', auth }),
  }
}

async function readEmployeesFromGoogleSheets() {
  const client = await getSheetsClient()
  if (!client) return null

  const { sheets, config } = client
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: config.spreadsheetId,
    range: `${config.sheetName}!A1:Z`,
  })

  const rows = response.data.values ?? []
  if (rows.length === 0) return []

  const headers = rows[0].map((header) => normalizeHeader(String(header)))
  const employees = rows.slice(1).map((row, index) => {
    const raw = Object.fromEntries(
      headers.map((header, headerIndex) => [header, row[headerIndex] ?? '']),
    )
    return normalizeEmployee(raw, index)
  })

  return employees
}

async function writeEmployeesToGoogleSheets(employees: EmployeeRecord[]) {
  const client = await getSheetsClient()
  if (!client) return false

  const { sheets, config } = client
  const values = [
    [...EMPLOYEE_HEADERS],
    ...employees.map((employee) => employeeToRow(employee)),
  ]

  await sheets.spreadsheets.values.update({
    spreadsheetId: config.spreadsheetId,
    range: `${config.sheetName}!A1`,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values },
  })

  return true
}

function readEmployeesFromLocalFile() {
  if (!fs.existsSync(LOCAL_FILE_PATH)) return []

  const fileBuffer = fs.readFileSync(LOCAL_FILE_PATH)
  const workbook = XLSX.read(fileBuffer, { type: 'buffer' })
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet)

  return Array.isArray(rows)
    ? rows.map((row, index) => normalizeEmployee(row, index))
    : []
}

function writeEmployeesToLocalFile(employees: EmployeeRecord[]) {
  const worksheet = XLSX.utils.json_to_sheet(employees)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Employees')
  const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })
  fs.writeFileSync(LOCAL_FILE_PATH, buffer)
}

export async function getEmployees() {
  const googleEmployees = await readEmployeesFromGoogleSheets().catch(
    () => null,
  )
  if (googleEmployees) return googleEmployees
  return readEmployeesFromLocalFile()
}

export async function addEmployee(
  input: Omit<EmployeeRecord, 'id'> & { id?: number },
) {
  const employees = await getEmployees()
  const nextId =
    employees.reduce((max, employee) => Math.max(max, employee.id), 0) + 1

  const newEmployee: EmployeeRecord = {
    id: input.id ?? nextId,
    name: input.name,
    email: input.email,
    employee_id: input.employee_id,
    designation: input.designation,
    department: input.department,
    joining_date: input.joining_date,
    salary: input.salary,
    manager: input.manager,
  }

  const updatedEmployees = [...employees, newEmployee]
  const googleSheetsConfigured = isGoogleSheetsEnabled()

  if (googleSheetsConfigured) {
    try {
      await writeEmployeesToGoogleSheets(updatedEmployees)
      return newEmployee
    } catch (err: unknown) {
      throw new Error(
        err instanceof Error
          ? `Google Sheets write failed: ${err.message}`
          : 'Google Sheets write failed',
      )
    }
  }

  try {
    writeEmployeesToLocalFile(updatedEmployees)
  } catch (err: unknown) {
    throw new Error(getLocalWriteErrorMessage(err))
  }

  return newEmployee
}

export function isGoogleSheetsEnabled() {
  return Boolean(getGoogleSheetsConfig())
}
