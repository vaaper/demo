export type Skill =
  | 'General cleaning'
  | 'Floor maintenance'
  | 'Window cleaning'
  | 'Deep cleaning'

export type ShiftStatus =
  | 'Confirmed'
  | 'Replacement needed'
  | 'Manager action required'

export type EmploymentStatus = 'Active' | 'On leave'

export interface Employee {
  id: string
  name: string
  initials: string
  skills: Skill[]
  availableFrom: string
  availableTo: string
  employmentStatus: EmploymentStatus
}

export interface Shift {
  id: string
  date: string
  startTime: string
  endTime: string
  location: string
  requiredSkills: Skill[]
  assignedEmployeeId: string | null
  originalEmployeeId: string | null
  absentEmployeeIds: string[]
  status: ShiftStatus
  absenceReason?: string
}

export interface MatchReason {
  text: string
  passed: boolean
}

export interface ReplacementCandidate {
  employee: Employee
  suitable: boolean
  reasons: MatchReason[]
  score: number
  workingHoursToday: number
  hoursAfterAssignment: number
}

export interface AppData {
  employees: Employee[]
  shifts: Shift[]
}

export interface DashboardSummary {
  totalShiftsToday: number
  confirmedShifts: number
  openShifts: number
  employeesAvailable: number
}

export type PageId = 'dashboard' | 'employees'

export interface ToastMessage {
  id: string
  type: 'success' | 'error' | 'warning'
  message: string
}
