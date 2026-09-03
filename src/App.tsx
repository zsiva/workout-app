import { useState } from 'react'
import { PlanProvider, usePlan } from './context/PlanContext'
import { PlanForm } from './components/workouts/PlanForm'
import { WeeklyBreakdown } from './components/workouts/WeeklyBreakdown'
import { ProgressDashboard } from './components/workouts/ProgressDashboard'
import { RacesList } from './components/races/RacesList'
import { Button } from './components/ui/Button'
import { BottomNav } from './components/ui/BottomNav'
import { cn } from './utils/cn'
import { generateMockPlan } from './utils/mockPlan'
import type { PlanFormInput } from './types/workout'

type Tab = 'dashboard' | 'plan' | 'races'

const TABS: { id: Tab; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'plan', label: 'Workout Plan' },
  { id: 'races', label: 'Races' },
]

const AppContent = () => {
  const { plan, setPlan, toggleWorkout, resetPlan } = usePlan()
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')

  const handleGeneratePlan = (input: PlanFormInput) => {
    setPlan(generateMockPlan(input))
  }

  const renderActiveView = () => {
    if (!plan) {
      return <PlanForm onSubmit={handleGeneratePlan} isSubmitting={false} error={null} />
    }

    if (activeTab === 'dashboard') {
      return <ProgressDashboard plan={plan} />
    }

    if (activeTab === 'plan') {
      return <WeeklyBreakdown plan={plan} onToggleWorkout={toggleWorkout} />
    }

    return <RacesList />
  }

  return (
    <main
      className={cn(
        'mx-auto flex min-h-screen max-w-2xl flex-col gap-6 bg-slate-50 px-4 py-10',
        plan && 'pb-24',
      )}
    >
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Workout Plan</h1>
        {plan && (
          <Button variant="ghost" onClick={resetPlan}>
            Start over
          </Button>
        )}
      </header>

      {renderActiveView()}

      {plan && (
        <BottomNav
          tabs={TABS}
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as Tab)}
        />
      )}
    </main>
  )
}

const App = () => (
  <PlanProvider>
    <AppContent />
  </PlanProvider>
)

export default App
