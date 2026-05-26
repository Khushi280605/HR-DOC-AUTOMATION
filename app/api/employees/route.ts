import { NextResponse } from 'next/server'
import { getEmployees } from '../../../lib/employee-store'

export async function GET() {
  try {
    const employees = await getEmployees()
    return NextResponse.json(employees)
  } catch (err) {
    console.error('Employee fetch error:', err)
    return NextResponse.json([])
  }
}
