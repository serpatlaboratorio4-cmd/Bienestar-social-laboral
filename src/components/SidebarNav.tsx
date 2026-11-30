import {
  Award,
  BarChart3,
  BookOpen,
  Bot,
  CalendarCheck2,
  CalendarDays,
  Compass,
  Home,
  Inbox,
  PlayCircle,
  UserPlus,
} from 'lucide-react';
import { SERPAT_LOGO_URL, type SectionId } from '../types';

interface SidebarNavProps {
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
  onStartTutorial: () => void;
}

const SIDEBAR_ITEMS: Array<{
  id: SectionId;
  label: string;
  sublabel: string;
  icon: typeof Home;
}> = [
  { id: 'inicio', label: 'Inicio', sublabel: 'Dashboard general', icon: Home },
  { id: 'presentacion', label: 'Módulo 1', sublabel: 'Presentación SerPAT', icon: Compass },
  { id: 'manual', label: 'Módulo 2', sublabel: 'Manual de Bienestar', icon: BookOpen },
  { id: 'programa_anual', label: 'Módulo 3', sublabel: 'Plan Anual Bienestar', icon: CalendarCheck2 },
  { id: 'registro', label: 'Módulo 4', sublabel: 'Registro y bienvenida', icon: UserPlus },
  { id: 'incentivos', label: 'Módulo 5', sublabel: 'Incentivos y métricas', icon: Award },
  { id: 'patty', label: 'Módulo 6', sublabel: 'Asistente Patty IA', icon: Bot },
  { id: 'reportes', label: 'Módulo 7', sublabel: 'Reportes automáticos', icon: BarChart3 },
  { id: 'calendario', label: 'Módulo 8', sublabel: 'Calendario 3D y Reloj', icon: CalendarDays },
  { id: 'buzon', label: 'Módulo 9', sublabel: 'Buzón de sugerencias', icon: Inbox },
];

export function SidebarNav({
  activeSection,
  onNavigate,
  onStartTutorial,
}: SidebarNavProps) {
  return (
    <aside
      aria-label="Menú lateral de módulos"
      className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-[#DCE7F0] sticky top-0 h-screen overflow-y-auto justify-between p-5 gap-4"
    >
      <div className="space-y-5">
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('inicio');
          }}
          className="flex flex-col items-start gap-1.5 px-2 py-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B436E]"
        >
          <img
            src={SERPAT_LOGO_URL}
            alt="SerPAT Servicios de Patología"
            referrerPolicy="no-referrer"
            className="h-[72px] w-auto max-w-full object-contain"
          />
          <span className="font-display text-sm font-bold text-[#0B436E] whitespace-nowrap">
            SerPAT Bienestar
          </span>
        </a>

        <nav className="space-y-1.5">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full min-h-[46px] px-3 py-2.5 rounded-xl flex items-center gap-3 text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B436E] text-white'
                    : 'text-[#0F2740] hover:bg-[#EEF4F9]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-[#D8C3A5]' : 'text-[#0B436E]'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold leading-tight truncate">
                    {item.label}
                  </p>
                  <p
                    className={`text-[11px] truncate ${
                      active ? 'text-[#D9E8F5]' : 'text-[#52677A]'
                    }`}
                  >
                    {item.sublabel}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="rounded-2xl bg-[#FAF6F0] border border-[#E5D7C3] p-4 space-y-3">
        <div>
          <p className="text-xs font-bold text-[#0F2740]">
            Tutoría Audiovisual
          </p>
          <p className="mt-1 text-[11px] text-[#52677A] leading-relaxed">
            Recorre cada módulo con nuestra guía animada en español latino.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartTutorial}
          className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#0B436E] text-white text-xs font-semibold hover:bg-[#1A659E] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <PlayCircle className="w-4 h-4" />
          <span>Ver tutorial</span>
        </button>
      </div>
    </aside>
  );
}
