import React from 'react'
import { CheckCircle2, Download, TrainFront, Volume2, VolumeX } from 'lucide-react'
import { STATE_METADATA } from '../data/hardwareData'
import type { SimulationSnapshot } from '../types/system'

interface HeaderBarProps {
  snapshot: SimulationSnapshot
  isExporting: boolean
  exportSuccessText: string | null
  onExportPng: () => void
  onToggleSound: () => void
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  snapshot,
  isExporting,
  exportSuccessText,
  onExportPng,
  onToggleSound,
}) => {
  const meta = STATE_METADATA[snapshot.state]

  return (
    <header className="sticky top-0 z-30 border-b border-[#DDD5C5] bg-[#FFFDF8]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        {/* Left Brand Title */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E3A8A] text-white shadow-sm">
            <TrainFront className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-[#1E3A8A]">
                鄉間平交道智慧柵欄系統
              </h1>
              <span className="hidden sm:inline-flex items-center rounded-full border border-dashed border-[#1E3A8A]/35 bg-[#F9F7F2] px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-[#1E3A8A]">
                Arduino Uno • 零腳位衝突
              </span>
            </div>
            <p className="text-[11.5px] text-slate-600">
              互動式 Arduino 接線藍圖與 <code className="font-mono font-bold text-[#1E3A8A]">millis()</code> 非阻塞狀態機模擬器
            </p>
          </div>
        </div>

        {/* Right Controls: Live Status Pill + Sound Toggle + 2x HD PNG Export */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Live Telemetry Status Pill */}
          <div
            className={`hidden md:inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold ${meta.badgeColor}`}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: meta.accentHex }}
            />
            <span>{meta.name}</span>
            <span className="opacity-40">|</span>
            <span className="font-mono">柵欄 {Math.round(snapshot.gateAngle)}°</span>
            <span className="opacity-40">|</span>
            <span className="font-mono">{snapshot.distanceCm} cm</span>
          </div>

          {/* Optional Piezo Buzzer Audio Synthesis Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            title={snapshot.soundEnabled ? '關閉蜂鳴器模擬音效' : '開啟蜂鳴器模擬音效'}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
              snapshot.soundEnabled
                ? 'border-[#1E3A8A] bg-[#1E3A8A]/10 text-[#1E3A8A]'
                : 'border-[#DDD5C5] bg-white text-slate-600 hover:border-[#1E3A8A]/40 hover:text-[#1E3A8A]'
            }`}
          >
            {snapshot.soundEnabled ? (
              <Volume2 className="h-4 w-4 text-[#1E3A8A]" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" />
            )}
            <span className="hidden sm:inline">
              {snapshot.soundEnabled ? '蜂鳴音效：開' : '蜂鳴音效：關'}
            </span>
          </button>

          {/* Primary Action: Export 2x HD PNG for Word Reports */}
          <button
            type="button"
            onClick={onExportPng}
            disabled={isExporting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1E3A8A] px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-900 active:scale-[0.98] disabled:opacity-60 transition-all cursor-pointer"
          >
            {exportSuccessText ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                <span>{exportSuccessText}</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                <span>{isExporting ? '正在匯出 2x PNG...' : '匯出高清 PNG（2x 解析度）'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
