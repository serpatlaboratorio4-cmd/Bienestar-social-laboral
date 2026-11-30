import type { User } from 'firebase/auth';
import { PlayCircle } from 'lucide-react';
import { SERPAT_LOGO_URL, type SectionId } from '../types';

interface TopNavProps {
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
  onStartTutorial: () => void;
  user: User | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

const SECTION_LABELS: Record<SectionId, string> = {
  inicio: 'Pantalla de Inicio',
  presentacion: 'Módulo 1 · Presentación',
  manual: 'Módulo 2 · Manual de Bienestar',
  programa_anual: 'Módulo 3 · Plan Anual de Bienestar',
  registro: 'Módulo 4 · Registro',
  incentivos: 'Módulo 5 · Incentivos y Métricas',
  patty: 'Módulo 6 · Asistente Patty IA',
  reportes: 'Módulo 7 · Reportes Automáticos',
  calendario: 'Módulo 8 · Calendario 3D y Reloj',
  buzon: 'Módulo 9 · Buzón de Sugerencias',
};

export function TopNav({
  activeSection,
  onNavigate,
  onStartTutorial,
  user,
  authLoading,
  onSignIn,
  onSignOut,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#DCE7F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-16 lg:h-14 py-1.5 lg:py-0 flex items-center justify-between gap-4">
        {/* Left: Brand on mobile/tablet, Breadcrumb on desktop (where Sidebar shows brand) */}
        <div className="flex items-center gap-3 min-w-0">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('inicio');
            }}
            className="lg:hidden flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <img
              src={SERPAT_LOGO_URL}
              alt="Logo SerPAT Servicios de Patología"
              referrerPolicy="no-referrer"
              className="h-14 w-auto object-contain"
            />
            <span className="font-display text-sm font-bold text-[#0B436E] hidden sm:inline">
              SerPAT Bienestar
            </span>
          </a>

          <div className="hidden lg:flex items-center gap-2 text-xs text-[#52677A] min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('inicio')}
              className="hover:text-[#0B436E] font-medium whitespace-nowrap cursor-pointer"
            >
              SerPAT Bienestar
            </button>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#0F2740] truncate">
              {SECTION_LABELS[activeSection]}
            </span>
          </div>
        </div>

        {/* Right: Tutorial launcher + Account action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onStartTutorial}
            className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#0B436E] bg-[#FAF6F0] border border-[#E5D7C3] hover:bg-[#F2E9DB] rounded-xl transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PlayCircle className="w-4 h-4 text-[#8C6D46]" />
            <span>Tutorial</span>
          </button>

          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              disabled={authLoading}
              className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#0B436E] bg-[#EEF4F9] hover:bg-[#DCE7F0] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Salir ({user.displayName?.split(' ')[0] || 'Cuenta'})
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authLoading}
              className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-[#0B436E] hover:bg-[#1A659E] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {authLoading ? 'Conectando...' : 'Acceder'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
