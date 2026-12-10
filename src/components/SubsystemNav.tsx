import React from 'react'
import { Layers } from 'lucide-react'
import { SUBSYSTEM_VIEWS } from '../data/hardwareData'
import type { SubsystemId } from '../types/system'

interface SubsystemNavProps {
  activeSubsystem: SubsystemId
  onSelectSubsystem: (id: SubsystemId) => void
}

export const SubsystemNav: React.FC<SubsystemNavProps> = ({
  activeSubsystem,
  onSelectSubsystem,
}) => {
  return (
    <nav
      aria-label="底部子系統接線導覽列"
      className="sticky bottom-0 z-20 border-t border-[#DDD5C5] bg-[#FFFDF8]/96 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-2 px-4 py-2">
        <div className="hidden lg:flex items-center gap-1.5 text-xs font-bold text-[#1E3A8A]">
          <Layers className="h-4 w-4" />
          <span>子系統接線視角</span>
        </div>

        <div className="grid flex-1 lg:flex-initial grid-cols-2 md:grid-cols-4 gap-1.5">
          {SUBSYSTEM_VIEWS.map((view) => {
            const isActive = activeSubsystem === view.id
            return (
              <button
                key={view.id}
                type="button"
                onClick={() => onSelectSubsystem(view.id)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white shadow-sm'
                    : 'border-[#DDD5C5] bg-white text-slate-700 hover:border-[#1E3A8A]/45 hover:bg-[#F9F7F2] hover:text-[#1E3A8A]'
                }`}
              >
                <span className="truncate">{view.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
