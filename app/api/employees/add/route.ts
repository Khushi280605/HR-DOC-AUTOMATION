import { NextRequest, NextResponse } from 'next/server'
import { addEmployee } from '../../../../lib/employee-store'

export async function POST(req: NextRequest) {
  try {
    const newEmployee = await req.json()
    const createdEmployee = await addEmployee(newEmployee)

    return NextResponse.json({ success: true, id: createdEmployee.id })
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to add employee' },
      { status: 500 },
    )
  }
}
