import {
  Award,
  BarChart3,
  BookOpen,
  Bot,
  CalendarCheck2,
  CalendarDays,
  Home,
  Inbox,
} from 'lucide-react';
import type { SectionId } from '../types';

interface MobileTabBarProps {
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
}

const TABS: Array<{ id: SectionId; label: string; icon: typeof Home }> = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'manual', label: 'Manual', icon: BookOpen },
  { id: 'programa_anual', label: 'Plan Anual', icon: CalendarCheck2 },
  { id: 'calendario', label: 'Calendario', icon: CalendarDays },
  { id: 'incentivos', label: 'Incentivos', icon: Award },
  { id: 'patty', label: 'Patty IA', icon: Bot },
  { id: 'reportes', label: 'Reportes', icon: BarChart3 },
  { id: 'buzon', label: 'Buzón', icon: Inbox },
];

export function MobileTabBar({ activeSection, onNavigate }: MobileTabBarProps) {
  return (
    <nav
      aria-label="Navegación móvil"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DCE7F0]"
    >
      <div className="flex items-center justify-between overflow-x-auto h-16 px-1 gap-0.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`flex-1 min-w-[60px] min-h-[44px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors cursor-pointer ${
                active
                  ? 'text-[#0B436E] font-semibold'
                  : 'text-[#52677A] hover:text-[#0B436E]'
              }`}
            >
              <Icon className="w-[20px] h-[20px]" strokeWidth={active ? 2.2 : 1.75} />
              <span className="text-[10px] leading-none whitespace-nowrap">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
