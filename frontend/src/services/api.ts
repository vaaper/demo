import { getToken, notifyUnauthorized } from './auth'
import type { AppData, Employee, EmploymentStatus, Shift, ShiftStatus, Skill } from '../types'

interface ShiftResponse {
  id: string
  date: string
  startTime: string
  endTime: string
  location: string
  requiredSkills: Skill[]
  assignedEmployeeId: string | null
  originalEmployeeId: string | null
  absentEmployeeIds: string[]
  absenceReason?: string | null
  status: string
}

async function send(path: string, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers)
  const token = getToken()
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(path, { ...init, headers })
  if (response.status === 401) {
    notifyUnauthorized()
  }

  return response
}

async function getJson<T>(path: string): Promise<T> {
  const response = await send(path)
  if (!response.ok) {
    throw new Error(`Request failed (${response.status}).`)
  }

  return response.json() as Promise<T>
}

function toShiftStatus(status: string): ShiftStatus {
  if (status === 'Replacement needed' || status === 'Manager action required' || status === 'Confirmed') {
    return status
  }

  return 'Confirmed'
}

function toShift(shift: ShiftResponse): Shift {
  return {
    id: shift.id,
    date: shift.date,
    startTime: shift.startTime,
    endTime: shift.endTime,
    location: shift.location,
    requiredSkills: shift.requiredSkills,
    assignedEmployeeId: shift.assignedEmployeeId,
    originalEmployeeId: shift.originalEmployeeId,
    absentEmployeeIds: shift.absentEmployeeIds,
    absenceReason: shift.absenceReason ?? undefined,
    status: toShiftStatus(shift.status),
  }
}

export async function reportShiftAbsence(shiftId: string, reason: string): Promise<Shift> {
  const response = await send(`/api/shifts/${shiftId}/absence`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason }),
  })

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null
    throw new Error(body?.error ?? `Request failed (${response.status}).`)
  }

  return toShift((await response.json()) as ShiftResponse)
}

async function postShift(path: string, body?: unknown): Promise<Shift> {
  const response = await send(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null
    throw new Error(payload?.error ?? `Request failed (${response.status}).`)
  }

  return toShift((await response.json()) as ShiftResponse)
}

export function createShift(values: CreateShiftRequest): Promise<Shift> {
  return postShift('/api/shifts', {
    ...values,
    startTime: values.startTime.slice(0, 5),
    endTime: values.endTime.slice(0, 5),
  })
}

export function appointShiftReplacement(shiftId: string, employeeId: string): Promise<Shift> {
  return postShift(`/api/shifts/${shiftId}/replacement`, { employeeId })
}

export function markShiftManagerAction(shiftId: string): Promise<Shift> {
  return postShift(`/api/shifts/${shiftId}/manager-action`)
}

export type EmployeeUpdate = Omit<Employee, 'id'>

export interface CreateShiftRequest {
  date: string
  startTime: string
  endTime: string
  location: string
  requiredSkills: Skill[]
}

function toEmployee(employee: Employee): Employee {
  return {
    ...employee,
    employmentStatus: employee.employmentStatus as EmploymentStatus,
  }
}

export async function createEmployee(values: EmployeeUpdate): Promise<Employee> {
  const response = await send('/api/employees', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  })

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null
    throw new Error(body?.error ?? `Request failed (${response.status}).`)
  }

  return toEmployee((await response.json()) as Employee)
}

export async function updateEmployee(id: string, values: EmployeeUpdate): Promise<Employee> {
  const response = await send(`/api/employees/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  })

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null
    throw new Error(body?.error ?? `Request failed (${response.status}).`)
  }

  return toEmployee((await response.json()) as Employee)
}

export async function fetchAppData(): Promise<AppData> {
  const [employees, shifts] = await Promise.all([
    getJson<Employee[]>('/api/employees'),
    getJson<ShiftResponse[]>('/api/shifts'),
  ])

  return {
    employees: employees.map(toEmployee),
    shifts: shifts.map(toShift),
  }
}
