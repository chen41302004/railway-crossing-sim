import React, { useEffect, useRef, useState } from 'react'
import {
  Check,
  Code2,
  Copy,
  Hand,
  Pause,
  Play,
  Radar,
  SlidersHorizontal,
} from 'lucide-react'
import { ARDUINO_CODE_BLOCKS, STATE_METADATA } from '../data/hardwareData'
import type { CrossingState, SimulationSnapshot } from '../types/system'

interface SimulatorPanelProps {
  snapshot: SimulationSnapshot
  onSelectState: (state: CrossingState) => void
  onToggleAutoDemo: () => void
  onChangeDistance: (cm: number) => void
  onTriggerButton: () => void
}

const STATE_BUTTONS: {
  state: CrossingState
  title: string
  sub: string
  activeCls: string
  dotCls: string
}[] = [
  {
    state: 0,
    title: '狀態 0：平時通行',
    sub: '綠燈亮 • 90° 開啟',
    activeCls: 'border-[#16A34A] bg-[#16A34A] text-white shadow-sm',
    dotCls: 'bg-[#16A34A]',
  },
  {
    state: 1,
    title: '狀態 1：列車預警',
    sub: '黃燈閃 • 間歇音',
    activeCls: 'border-amber-600 bg-amber-600 text-white shadow-sm',
    dotCls: 'bg-amber-500',
  },
  {
    state: 2,
    title: '狀態 2：柵欄封閉',
    sub: '紅燈閃 • 0° 連續音',
    activeCls: 'border-[#DC2626] bg-[#DC2626] text-white shadow-sm',
    dotCls: 'bg-[#DC2626]',
  },
  {
    state: 3,
    title: '狀態 3：通過復歸',
    sub: '安全延遲 → 升 90°',
    activeCls: 'border-[#1E3A8A] bg-[#1E3A8A] text-white shadow-sm',
    dotCls: 'bg-[#1E3A8A]',
  },
]

export const SimulatorPanel: React.FC<SimulatorPanelProps> = ({
  snapshot,
  onSelectState,
  onToggleAutoDemo,
  onChangeDistance,
  onTriggerButton,
}) => {
  const [copied, setCopied] = useState(false)
  const activeBlockRef = useRef<HTMLDivElement | null>(null)
  const codeContainerRef = useRef<HTMLDivElement | null>(null)

  // Smoothly keep the active switch-case block visible inside the code container
  useEffect(() => {
    if (activeBlockRef.current && codeContainerRef.current) {
      const container = codeContainerRef.current
      const el = activeBlockRef.current
      const targetTop = el.offsetTop - container.clientHeight / 2 + el.clientHeight / 2
      container.scrollTo({
        top: Math.max(0, targetTop),
        behavior: 'smooth',
      })
    }
  }, [snapshot.state])

  const handleCopyCode = async () => {
    const fullCode = ARDUINO_CODE_BLOCKS.flatMap((b) => b.lines).join('\n')
    try {
      await navigator.clipboard.writeText(fullCode)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Fallback ignored gracefully
    }
  }

  const sliderZoneColor =
    snapshot.distanceCm <= 25
      ? '#DC2626'
      : snapshot.distanceCm <= 50
        ? '#D97706'
        : '#16A34A'

  return (
    <section className="flex flex-col rounded-2xl border border-[#DDD5C5] bg-white shadow-sm overflow-hidden">
      {/* Simulator Section Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#EAE3D5] bg-[#FAF7F1] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#1E3A8A] text-white">
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </span>
          <div>
            <h2 className="text-xs font-extrabold text-[#1E3A8A]">
              平交道情境模擬器（動手試試）
            </h2>
            <p className="text-[10.5px] text-slate-500">
              即時連動 SVG 柵欄、LED、聲波與 LCD 字幕
            </p>
          </div>
        </div>

        {/* Auto-Cycle Full Demo Toggle */}
        <button
          type="button"
          onClick={onToggleAutoDemo}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11.5px] font-bold transition-all cursor-pointer ${
            snapshot.autoDemo
              ? 'bg-[#DC2626] text-white shadow-xs hover:bg-red-700'
              : 'bg-[#1E3A8A] text-white shadow-xs hover:bg-blue-900'
          }`}
        >
          {snapshot.autoDemo ? (
            <>
              <Pause className="h-3.5 w-3.5" />
              <span>暫停演示</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" />
              <span>自動演示完整周期</span>
            </>
          )}
        </button>
      </div>

      <div className="p-3.5 space-y-3">
        {/* Live State Reason Strip */}
        <div className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-[#1E3A8A]/30 bg-[#F9F7F2] px-3 py-2 text-[11px]">
          <span className="font-semibold text-slate-700 leading-snug">{snapshot.stateReason}</span>
          <span
            className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${
              STATE_METADATA[snapshot.state].badgeColor
            }`}
          >
            {Math.round(snapshot.gateAngle)}°
          </span>
        </div>

        {/* (a) 4 State Control Buttons */}
        <div className="grid grid-cols-2 gap-2">
          {STATE_BUTTONS.map((btn) => {
            const isActive = snapshot.state === btn.state
            return (
              <button
                key={btn.state}
                type="button"
                onClick={() => onSelectState(btn.state)}
                className={`flex flex-col items-start rounded-xl border px-2.5 py-2 text-left transition-all cursor-pointer ${
                  isActive
                    ? btn.activeCls
                    : 'border-slate-200 bg-[#FCFBF8] text-slate-700 hover:border-[#1E3A8A]/40 hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[11.5px] font-bold">
                  <span
                    className={`h-2 w-2 rounded-full ${isActive ? 'bg-white' : btn.dotCls}`}
                  />
                  <span>{btn.title}</span>
                </div>
                <span
                  className={`mt-0.5 text-[10px] font-medium ${
                    isActive ? 'text-white/90' : 'text-slate-500'
                  }`}
                >
                  {btn.sub}
                </span>
              </button>
            )
          })}
        </div>

        {/* (b) HC-SR04 Distance Slider (5 cm ~ 80 cm) & Manual INPUT_PULLUP Button */}
        <div className="rounded-xl border border-[#E5DEC9] bg-[#FAF8F3] p-3 space-y-3">
          {/* Distance Slider */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="train-distance-slider"
                className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#1E3A8A]"
              >
                <Radar className="h-3.5 w-3.5 text-[#0284C7]" />
                <span>列車距離滑桿（HC-SR04：5 ～ 80 cm）</span>
              </label>
              <span
                className="rounded-md px-2 py-0.5 font-mono text-xs font-extrabold text-white"
                style={{ backgroundColor: sliderZoneColor }}
              >
                {snapshot.distanceCm} cm
              </span>
            </div>
            <input
              id="train-distance-slider"
              type="range"
              min={5}
              max={80}
              step={1}
              value={snapshot.distanceCm}
              onChange={(e) => onChangeDistance(Number(e.target.value))}
              className="w-full engineering-slider cursor-pointer"
              style={{
                background:
                  'linear-gradient(to right, #DC2626 0%, #DC2626 27%, #F59E0B 27%, #F59E0B 60%, #16A34A 60%, #16A34A 100%)',
              }}
            />
            <div className="mt-1 flex justify-between font-mono text-[9.5px] font-semibold text-slate-500">
              <span className="text-[#DC2626]">5cm (≤25 封閉)</span>
              <span className="text-amber-700">≤50cm (預警)</span>
              <span className="text-[#16A34A]">&gt;55cm (復歸/安全) 80cm</span>
            </div>
          </div>

          {/* Manual INPUT_PULLUP Button Row */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E8E1D2]">
            <div className="text-[11px]">
              <div className="font-bold text-slate-700">手動測試按鈕（Arduino D5）</div>
              <div className="font-mono text-[10px] text-slate-500">
                INPUT_PULLUP：
                <span
                  className={`font-bold ${
                    snapshot.buttonPressed ? 'text-[#DC2626]' : 'text-[#16A34A]'
                  }`}
                >
                  {snapshot.buttonPressed ? 'LOW (按下導通 GND)' : 'HIGH (內部上拉 5V)'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onTriggerButton}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer active:scale-95 ${
                snapshot.buttonPressed
                  ? 'border-[#DC2626] bg-[#DC2626] text-white'
                  : 'border-purple-600 bg-purple-600 text-white hover:bg-purple-700 shadow-xs'
              }`}
            >
              <Hand className="h-3.5 w-3.5" />
              <span>手動按鈕觸發</span>
            </button>
          </div>
        </div>

        {/* (c) Live Highlighted millis() Non-Blocking Arduino Code Viewer */}
        <div className="rounded-xl border border-slate-800 bg-[#0F172A] overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-700/80 bg-[#1E293B] px-3 py-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-200">
              <Code2 className="h-3.5 w-3.5 text-sky-400" />
              <span className="font-mono">crossing_fsm_millis.ino</span>
              <span className="rounded bg-sky-500/20 px-1.5 py-0.5 font-mono text-[9.5px] text-sky-300">
                State {snapshot.state} Active
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1 rounded-md bg-slate-700/80 px-2 py-0.5 text-[10px] font-semibold text-slate-200 hover:bg-slate-600 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span className="text-emerald-300">已複製</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>複製程式</span>
                </>
              )}
            </button>
          </div>

          <div
            ref={codeContainerRef}
            className="relative max-h-[210px] overflow-y-auto p-2.5 font-mono text-[10.5px] leading-[1.55] text-slate-300 space-y-0.5"
          >
            {ARDUINO_CODE_BLOCKS.map((block) => {
              const isCurrentStateBlock = block.stateMatch === snapshot.state
              const highlightAccent =
                snapshot.state === 0
                  ? 'border-l-[#16A34A] bg-[#16A34A]/18 text-emerald-100'
                  : snapshot.state === 1
                    ? 'border-l-amber-400 bg-amber-500/18 text-amber-100'
                    : snapshot.state === 2
                      ? 'border-l-[#DC2626] bg-[#DC2626]/22 text-rose-100'
                      : 'border-l-sky-400 bg-sky-500/20 text-sky-100'

              return (
                <div
                  key={block.id}
                  ref={isCurrentStateBlock ? activeBlockRef : undefined}
                  className={`rounded-md px-2 py-1 transition-all duration-200 border-l-[3px] ${
                    isCurrentStateBlock
                      ? `${highlightAccent} font-medium`
                      : 'border-l-transparent opacity-75'
                  }`}
                >
                  {block.lines.map((line, idx) => (
                    <div key={idx} className="whitespace-pre">
                      {line === '' ? '\u00A0' : line}
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
