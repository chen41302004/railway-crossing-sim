import React, { useState } from 'react'
import {
  AlertTriangle,
  Cpu,
  GitBranch,
  Info,
  ListChecks,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import { COMPONENT_SPECS, PINOUT_TABLE, STATE_METADATA } from '../data/hardwareData'
import type { CrossingState, InfoTabId, SimulationSnapshot } from '../types/system'

interface InfoTabsProps {
  snapshot: SimulationSnapshot
  hoveredWireId: string | null
  onHoverWire: (wireId: string | null) => void
  onSelectState: (state: CrossingState) => void
}

const TABS: { id: InfoTabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: '總覽', icon: Info },
  { id: 'pinout', label: '腳位表', icon: ListChecks },
  { id: 'specs', label: '元件規格', icon: Cpu },
  { id: 'flowchart', label: 'millis() 非阻塞狀態機流程圖', icon: GitBranch },
]

export const InfoTabs: React.FC<InfoTabsProps> = ({
  snapshot,
  hoveredWireId,
  onHoverWire,
  onSelectState,
}) => {
  const [activeTab, setActiveTab] = useState<InfoTabId>('overview')

  return (
    <section className="rounded-2xl border border-[#DDD5C5] bg-white shadow-sm overflow-hidden shrink-0">
      {/* 4-Tab Header Bar */}
      <div
        role="tablist"
        aria-label="系統工程資訊頁籤"
        className="flex items-center border-b border-[#EAE3D5] bg-[#FAF7F1] p-1 gap-1"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-auto flex items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer leading-tight ${
                isActive
                  ? 'bg-[#1E3A8A] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-white hover:text-[#1E3A8A]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Tab Content Panel */}
      <div className="max-h-[258px] overflow-y-auto p-3 text-xs">
        {activeTab === 'overview' && (
          <div className="space-y-3">
            <div className="rounded-xl border border-dashed border-[#1E3A8A]/35 bg-[#F9F7F2] p-3">
              <div className="flex items-center gap-1.5 font-bold text-[#1E3A8A] mb-1">
                <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
                <span>系統核心設計目標</span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                以 <strong>Arduino Uno R3</strong> 打造鄉間無人平交道智慧防護系統：整合{' '}
                <span className="font-mono font-semibold text-[#1E3A8A]">HC-SR04</span> 列車測距、
                <span className="font-mono font-semibold text-[#1E3A8A]">SG90</span> 平順柵欄、
                三色 LED 號誌、壓電蜂鳴器與{' '}
                <span className="font-mono font-semibold text-[#1E3A8A]">I2C 1602 LCD</span>{' '}
                雙行顯示，全腳位零衝突配置。
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5">
                <div className="font-bold text-[#1E3A8A] mb-1 flex items-center gap-1">
                  <Zap className="h-3.5 w-3.5 text-amber-600" />
                  <span>為何堅持 millis() 非阻塞？</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  避免 <code className="font-mono text-[#DC2626] font-semibold">delay()</code>{' '}
                  凍結 CPU：讓紅黃燈閃爍、蜂鳴器鳴響、柵欄旋轉與超音波測距能真正「並行」即時響應。
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5">
                <div className="font-bold text-[#1E3A8A] mb-1">I2C 與 INPUT_PULLUP 巧思</div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  LCD 採用 I2C 僅佔用 <code className="font-mono font-bold">A4/A5</code>；按鈕使用{' '}
                  <code className="font-mono font-bold text-purple-700">INPUT_PULLUP</code>（未按 HIGH、按下 LOW），省去外接上拉電阻。
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-dashed border-amber-500/60 bg-amber-50/80 p-2.5 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-[11px] text-amber-900 leading-relaxed">
                <strong className="font-bold">硬體供電與限流提醒：</strong>
                三顆 LED 皆須串聯 <strong>220Ω 限流電阻</strong>（約 13.6 mA）；SG90 伺服馬達與 I2C
                LCD 若同時滿載，強烈建議<strong>外接 5V 電源並與 Uno 共地</strong>，防止電壓驟降重啟。
              </div>
            </div>
          </div>
        )}

        {activeTab === 'pinout' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-500 px-0.5">
              <span>移至任一列可同步高亮左側畫布杜邦線</span>
              <span className="font-mono font-bold text-[#16A34A]">● 零腳位衝突</span>
            </div>
            <div className="rounded-xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
              {PINOUT_TABLE.map((row) => {
                const isHovered = hoveredWireId === row.id
                return (
                  <div
                    key={row.id}
                    onMouseEnter={() => onHoverWire(row.id)}
                    onMouseLeave={() => onHoverWire(null)}
                    className={`grid grid-cols-[74px_minmax(0,1fr)] gap-2 px-2.5 py-2 transition-colors cursor-pointer ${
                      isHovered ? 'bg-[#1E3A8A]/10' : 'hover:bg-[#F9F7F2]'
                    }`}
                  >
                    <div className="flex flex-col items-start gap-0.5">
                      <span
                        className="inline-flex items-center rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold text-white"
                        style={{ backgroundColor: row.wireColor }}
                      >
                        {row.arduinoPin}
                      </span>
                      <span className="font-mono text-[9.5px] text-slate-500 leading-tight">
                        {row.signalType}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-slate-800 text-[11.5px] truncate">
                          {row.moduleName}
                        </span>
                        <span className="shrink-0 font-mono text-[9.5px] text-slate-400">
                          {row.wireColorName}
                        </span>
                      </div>
                      <p className="text-[10.5px] text-slate-600 leading-snug mt-0.5">
                        {row.notes}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {activeTab === 'specs' && (
          <div className="space-y-2.5">
            {COMPONENT_SPECS.map((spec) => (
              <div
                key={spec.id}
                className="rounded-xl border border-[#E6DFD1] bg-[#FCFBF8] p-2.5 hover:border-[#1E3A8A]/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div>
                    <h4 className="font-bold text-[#1E3A8A] text-xs">{spec.name}</h4>
                    <span className="font-mono text-[10px] text-slate-500">{spec.model}</span>
                  </div>
                  <span className="shrink-0 rounded-md bg-[#1E3A8A]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#1E3A8A]">
                    {spec.pinsUsed}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mb-1.5 leading-relaxed">{spec.summary}</p>
                <div className="flex flex-wrap gap-1.5 text-[10px] font-mono mb-1.5">
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">
                    電壓：{spec.voltage}
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">
                    電流：{spec.current}
                  </span>
                </div>
                <ul className="space-y-0.5 text-[10.5px] text-slate-600 list-disc list-inside">
                  {spec.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'flowchart' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>點擊節點可直接切換狀態，即時高亮目前執行區塊</span>
              <span className="font-mono font-bold text-[#1E3A8A]">
                millis() = {(snapshot.simMillis / 1000).toFixed(1)}s
              </span>
            </div>

            {/* Interactive SVG State Machine Diagram */}
            <svg viewBox="0 0 448 224" className="w-full h-auto rounded-xl border border-[#E5DEC9] bg-[#F9F7F2]">
              <defs>
                <marker id="fsmArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
                </marker>
                <marker id="fsmArrowActive" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#1E3A8A" />
                </marker>
              </defs>

              {/* Transitions with generous horizontal gap (x=172..276 = 104px) */}
              {/* 0 -> 1 */}
              <path
                d="M 174 52 L 270 52"
                fill="none"
                stroke={snapshot.state === 0 ? '#1E3A8A' : '#94A3B8'}
                strokeWidth="2"
                markerEnd={snapshot.state === 0 ? 'url(#fsmArrowActive)' : 'url(#fsmArrow)'}
              />
              <text x="224" y="42" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#475569" fontFamily="JetBrains Mono, monospace">
                ≤50cm / BTN
              </text>

              {/* 1 -> 2 */}
              <path
                d="M 352 84 L 352 132"
                fill="none"
                stroke={snapshot.state === 1 ? '#1E3A8A' : '#94A3B8'}
                strokeWidth="2"
                markerEnd={snapshot.state === 1 ? 'url(#fsmArrowActive)' : 'url(#fsmArrow)'}
              />
              <text x="362" y="112" textAnchor="start" fontSize="8.5" fontWeight="700" fill="#DC2626" fontFamily="JetBrains Mono, monospace">
                ≤25cm / 強制
              </text>

              {/* 2 -> 3 */}
              <path
                d="M 274 166 L 178 166"
                fill="none"
                stroke={snapshot.state === 2 ? '#1E3A8A' : '#94A3B8'}
                strokeWidth="2"
                markerEnd={snapshot.state === 2 ? 'url(#fsmArrowActive)' : 'url(#fsmArrow)'}
              />
              <text x="224" y="182" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#475569" fontFamily="JetBrains Mono, monospace">
                dist &gt; 55cm
              </text>

              {/* 3 -> 0 */}
              <path
                d="M 96 134 L 96 86"
                fill="none"
                stroke={snapshot.state === 3 ? '#1E3A8A' : '#94A3B8'}
                strokeWidth="2"
                markerEnd={snapshot.state === 3 ? 'url(#fsmArrowActive)' : 'url(#fsmArrow)'}
              />
              <text x="106" y="112" textAnchor="start" fontSize="8.5" fontWeight="700" fill="#16A34A" fontFamily="JetBrains Mono, monospace">
                延遲2s + 90°
              </text>

              {/* State Nodes */}
              {(
                [
                  { s: 0 as CrossingState, x: 20, y: 20, title: '狀態 0：平時通行', sub: '綠燈亮 • 90° 開啟', color: '#16A34A' },
                  { s: 1 as CrossingState, x: 276, y: 20, title: '狀態 1：列車預警', sub: '黃燈閃 • 間歇音', color: '#D97706' },
                  { s: 2 as CrossingState, x: 276, y: 136, title: '狀態 2：柵欄封閉', sub: '紅燈閃 • 降至 0°', color: '#DC2626' },
                  { s: 3 as CrossingState, x: 20, y: 136, title: '狀態 3：通過復歸', sub: '安全延遲 → 升 90°', color: '#1E3A8A' },
                ]
              ).map((node) => {
                const active = snapshot.state === node.s
                return (
                  <g
                    key={node.s}
                    onClick={() => onSelectState(node.s)}
                    style={{ cursor: 'pointer' }}
                  >
                    {active && (
                      <rect
                        x={node.x - 4}
                        y={node.y - 4}
                        width="160"
                        height="68"
                        rx="14"
                        fill="none"
                        stroke={node.color}
                        strokeWidth="2"
                        strokeDasharray="5 3"
                      />
                    )}
                    <rect
                      x={node.x}
                      y={node.y}
                      width="152"
                      height="60"
                      rx="11"
                      fill={active ? node.color : '#FFFFFF'}
                      stroke={node.color}
                      strokeWidth={active ? 2 : 1.4}
                    />
                    <text
                      x={node.x + 76}
                      y={node.y + 24}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="800"
                      fill={active ? '#FFFFFF' : node.color}
                      fontFamily="Noto Sans TC, sans-serif"
                    >
                      {node.title}
                    </text>
                    <text
                      x={node.x + 76}
                      y={node.y + 43}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="600"
                      fill={active ? '#F8FAFC' : '#475569'}
                      fontFamily="Noto Sans TC, sans-serif"
                    >
                      {node.sub}
                    </text>
                  </g>
                )
              })}

              {/* Bottom Current State Telemetry */}
              <text
                x="224"
                y="214"
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="700"
                fill="#1E3A8A"
                fontFamily="Noto Sans TC, sans-serif"
              >
                millis() 非阻塞排程 • 目前：{STATE_METADATA[snapshot.state].name}（柵欄 {Math.round(snapshot.gateAngle)}°）
              </text>
            </svg>
          </div>
        )}
      </div>
    </section>
  )
}
