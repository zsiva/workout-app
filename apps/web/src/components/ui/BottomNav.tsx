import { cn } from '../../utils/cn'

interface NavTab {
  id: string
  label: string
}

interface BottomNavProps {
  tabs: NavTab[]
  activeTab: string
  onChange: (id: string) => void
}

export const BottomNav = ({ tabs, activeTab, onChange }: BottomNavProps) => (
  <nav className="fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white">
    <div className="mx-auto flex max-w-2xl">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          aria-current={activeTab === tab.id ? 'page' : undefined}
          className={cn(
            'flex-1 py-3 text-center text-sm font-medium transition-colors',
            activeTab === tab.id ? 'text-emerald-600' : 'text-slate-500 hover:text-slate-700',
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  </nav>
)
