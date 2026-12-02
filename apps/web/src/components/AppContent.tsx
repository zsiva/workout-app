import { useState } from "react";
import { usePlan } from "../context/PlanContext";
import { WorkoutPlanView } from "./workouts/WorkoutPlanView";
import { ProgressDashboard } from "./workouts/ProgressDashboard";
import { ActivitiesView } from "./activities/ActivitiesView";
import { ActivityDashboard } from "./activities/ActivityDashboard";
import { RacesList } from "./races/RacesList";
import { Button } from "./ui/Button";
import { BottomNav } from "./ui/BottomNav";

type Tab = "dashboard" | "plan" | "activities" | "races";

interface TabConfig {
  id: Tab;
  label: string;
}

const TABS: TabConfig[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "plan", label: "Workouts" },
  { id: "activities", label: "Activities" },
  { id: "races", label: "Races" },
];

export const AppContent = () => {
  const { plan, resetPlan } = usePlan();
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");

  const renderActiveView = () => {
    if (activeTab === "dashboard") {
      return (
        <div className="flex flex-col gap-6">
          {plan && <ProgressDashboard plan={plan} />}

          <ActivityDashboard />
        </div>
      );
    }

    if (activeTab === "plan") {
      return <WorkoutPlanView />;
    }

    if (activeTab === "activities") {
      return <ActivitiesView />;
    }

    return <RacesList />;
  };

  const heading =
    TABS.find((tab) => tab.id === activeTab)?.label ?? "Workout Plan";

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 bg-slate-50 px-4 py-10 pb-24">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">{heading}</h1>
        {plan && activeTab === "plan" && (
          <Button variant="ghost" onClick={resetPlan}>
            Start over
          </Button>
        )}
      </header>

      {renderActiveView()}

      <BottomNav
        tabs={TABS}
        activeTab={activeTab}
        onChange={(id) => setActiveTab(id as Tab)}
      />
    </main>
  );
};
