import { useCallback, useEffect, useMemo, useState } from 'react'
import { countAvailableEmployees } from '../services/replacementMatcher'
import { todayIso } from '../services/time'
import {
  appointShiftReplacement,
  createEmployee,
  createShift,
  fetchAppData,
  markShiftManagerAction,
  reportShiftAbsence,
  updateEmployee,
  type CreateShiftRequest,
  type EmployeeUpdate,
} from '../services/api'
import type { DashboardSummary, Employee, Shift, ToastMessage } from '../types'

export function useAppState() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [shifts, setShifts] = useState<Shift[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const notify = useCallback((type: ToastMessage['type'], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    setToasts((current) => [...current, { id, type, message }])
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
    }, 4000)
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const data = await fetchAppData()
      setEmployees(data.employees)
      setShifts(data.shifts)
    } catch {
      setLoadError('Could not load employees and shifts from the API.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const reportAbsence = useCallback(
    async (shiftId: string, reason: string) => {
      try {
        const updated = await reportShiftAbsence(shiftId, reason)
        setShifts((current) => current.map((shift) => (shift.id === shiftId ? updated : shift)))
        notify('warning', 'Absence reported. A replacement is needed.')
      } catch (error) {
        notify('error', error instanceof Error ? error.message : 'Could not report the absence.')
      }
    },
    [notify],
  )

  const assignReplacement = useCallback(
    async (shiftId: string, employeeId: string) => {
      try {
        const updated = await appointShiftReplacement(shiftId, employeeId)
        setShifts((current) => current.map((shift) => (shift.id === shiftId ? updated : shift)))
        const name = employees.find((employee) => employee.id === employeeId)?.name ?? 'the employee'
        notify('success', `${name} has been assigned as replacement.`)
      } catch (error) {
        notify('error', error instanceof Error ? error.message : 'Could not assign the replacement.')
      }
    },
    [employees, notify],
  )

  const markManagerActionRequired = useCallback(
    async (shiftId: string) => {
      try {
        const updated = await markShiftManagerAction(shiftId)
        setShifts((current) => current.map((shift) => (shift.id === shiftId ? updated : shift)))
        if (updated.status === 'Manager action required') {
          notify('error', 'No suitable replacement found. This shift needs manager action.')
        }
      } catch (error) {
        notify('error', error instanceof Error ? error.message : 'Could not update the shift.')
      }
    },
    [notify],
  )

  const summary: DashboardSummary = useMemo(() => {
    const todaysShifts = shifts.filter((shift) => shift.date === todayIso())
    const confirmedShifts = shifts.filter((shift) => shift.status === 'Confirmed').length
    const openShifts = shifts.filter((shift) => shift.status !== 'Confirmed').length

    return {
      totalShiftsToday: todaysShifts.length,
      confirmedShifts,
      openShifts,
      employeesAvailable: countAvailableEmployees(employees, shifts),
    }
  }, [employees, shifts])

  const saveEmployee = useCallback(
    async (id: string, values: EmployeeUpdate) => {
      const updated = await updateEmployee(id, values)
      setEmployees((current) => current.map((employee) => (employee.id === id ? updated : employee)))
      notify('success', `${updated.name} was updated.`)
    },
    [notify],
  )

  const addEmployee = useCallback(
    async (values: EmployeeUpdate) => {
      const created = await createEmployee(values)
      setEmployees((current) =>
        [...current, created].sort((a, b) => a.name.localeCompare(b.name)),
      )
      notify('success', `${created.name} was added.`)
    },
    [notify],
  )

  const addShift = useCallback(
    async (values: CreateShiftRequest) => {
      const created = await createShift(values)
      setShifts((current) => [...current, created])
      notify('success', `Shift at ${created.location} was created.`)
    },
    [notify],
  )

  const getEmployeeById = useCallback(
    (id: string | null) => employees.find((employee) => employee.id === id),
    [employees],
  )

  return {
    employees,
    shifts,
    loading,
    loadError,
    reload: load,
    toasts,
    summary,
    reportAbsence,
    assignReplacement,
    markManagerActionRequired,
    saveEmployee,
    addEmployee,
    addShift,
    notify,
    dismissToast,
    getEmployeeById,
  }
}
