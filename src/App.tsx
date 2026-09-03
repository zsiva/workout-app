import { PlanProvider, usePlan } from './context/PlanContext';
import { PlanForm } from './components/workouts/PlanForm';
import { WeeklyBreakdown } from './components/workouts/WeeklyBreakdown';
import { ProgressDashboard } from './components/workouts/ProgressDashboard';
import { Button } from './components/ui/Button';
import { generateMockPlan } from './utils/mockPlan';
import type { PlanFormInput } from './types/workout';

const AppContent = () => {
  const { plan, setPlan, toggleWorkout, resetPlan } = usePlan();

  const handleGeneratePlan = (input: PlanFormInput) => {
    setPlan(generateMockPlan(input));
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 bg-slate-50 px-4 py-10">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Workout Plan</h1>
        {plan && (
          <Button variant="ghost" onClick={resetPlan}>
            Start over
          </Button>
        )}
      </header>

      {!plan ? (
        <PlanForm onSubmit={handleGeneratePlan} isSubmitting={false} error={null} />
      ) : (
        <>
          <ProgressDashboard plan={plan} />
          <WeeklyBreakdown plan={plan} onToggleWorkout={toggleWorkout} />
        </>
      )}
    </main>
  );
};

const App = () => (
  <PlanProvider>
    <AppContent />
  </PlanProvider>
);

export default App;
