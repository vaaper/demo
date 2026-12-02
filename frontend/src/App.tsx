import { useCallback, useEffect, useState } from 'react'
import { AbsenceModal } from './components/AbsenceModal'
import { Header } from './components/Header'
import { ReplacementModal } from './components/ReplacementModal'
import { Sidebar } from './components/Sidebar'
import { ToastStack } from './components/ToastStack'
import { useAppState } from './hooks/useAppState'
import { Dashboard } from './pages/Dashboard'
import { Employees } from './pages/Employees'
import { Login } from './pages/Login'
import { clearToken, getToken, onUnauthorized } from './services/auth'
import type { PageId, Shift } from './types'

const titles: Record<PageId, string> = {
  dashboard: 'Dashboard',
  employees: 'Employees',
}

export default function App() {
  const [token, setToken] = useState(getToken)

  useEffect(() => onUnauthorized(() => setToken(null)), [])

  if (!token) {
    return <Login onLoggedIn={() => setToken(getToken())} />
  }

  return <AdminPanel onLogout={() => { clearToken(); setToken(null) }} />
}

function AdminPanel({ onLogout }: { onLogout: () => void }) {
  const {
    employees,
    shifts,
    toasts,
    summary,
    loading,
    loadError,
    reload,
    reportAbsence,
    assignReplacement,
    markManagerActionRequired,
    saveEmployee,
    addEmployee,
    addShift,
    dismissToast,
    getEmployeeById,
  } = useAppState()

  const [page, setPage] = useState<PageId>('dashboard')
  const [mobileNav, setMobileNav] = useState(false)
  const [absenceShift, setAbsenceShift] = useState<Shift | null>(null)
  const [replacementShift, setReplacementShift] = useState<Shift | null>(null)

  const handleNoMatch = useCallback(() => {
    if (replacementShift) {
      markManagerActionRequired(replacementShift.id)
    }
  }, [markManagerActionRequired, replacementShift])

  return (
    <div className="flex h-screen overflow-hidden bg-[#f3f5f8]">
      <Sidebar
        currentPage={page}
        onNavigate={setPage}
        mobileOpen={mobileNav}
        onCloseMobile={() => setMobileNav(false)}
        onLogout={onLogout}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
        <Header title={titles[page]} onOpenMobileNav={() => setMobileNav(true)} onLogout={onLogout} />
        <main className="flex-1 px-4 py-6 sm:px-8">
          {loading ? (
            <p className="text-sm text-slate-500">Loading employees and shifts…</p>
          ) : null}
          {loadError ? (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              <p>{loadError}</p>
              <button
                type="button"
                onClick={() => void reload()}
                className="mt-3 rounded-lg bg-red-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-800"
              >
                Try again
              </button>
            </div>
          ) : null}
          {!loading && !loadError && page === 'dashboard' ? (
            <Dashboard
              summary={summary}
              shifts={shifts}
              employees={employees}
              onReportAbsence={setAbsenceShift}
              onFindReplacement={setReplacementShift}
              onCreateShift={addShift}
            />
          ) : null}
          {!loading && !loadError && page === 'employees' ? (
            <Employees
              employees={employees}
              shifts={shifts}
              onSave={saveEmployee}
              onCreate={addEmployee}
            />
          ) : null}
        </main>
      </div>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      {absenceShift ? (
        <AbsenceModal
          shift={absenceShift}
          employee={getEmployeeById(absenceShift.assignedEmployeeId)}
          onCancel={() => setAbsenceShift(null)}
          onConfirm={(reason) => {
            reportAbsence(absenceShift.id, reason)
            setAbsenceShift(null)
          }}
        />
      ) : null}

      {replacementShift ? (
        <ReplacementModal
          shift={shifts.find((shift) => shift.id === replacementShift.id) ?? replacementShift}
          employees={employees}
          shifts={shifts}
          onClose={() => setReplacementShift(null)}
          onAssign={(employeeId) => {
            assignReplacement(replacementShift.id, employeeId)
            setReplacementShift(null)
          }}
          onNoMatch={handleNoMatch}
        />
      ) : null}
    </div>
  )
}
