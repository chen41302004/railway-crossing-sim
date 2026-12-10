import React, { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff, Maximize2, Move, ZoomIn, ZoomOut } from 'lucide-react'
import { SUBSYSTEM_VIEWS, WIRE_DEFINITIONS } from '../data/hardwareData'
import type { SimulationSnapshot, SubsystemId, WireDefinition } from '../types/system'
import { ArduinoUnoSvg } from './svg/ArduinoUnoSvg'
import { BreadboardLedsSvg } from './svg/BreadboardLedsSvg'
import { BuzzerAndButtonSvg } from './svg/BuzzerAndButtonSvg'
import { Lcd1602Svg } from './svg/Lcd1602Svg'
import { ServoGateSvg } from './svg/ServoGateSvg'
import { UltrasonicSvg } from './svg/UltrasonicSvg'

interface WiringCanvasProps {
  svgRef: React.RefObject<SVGSVGElement | null>
  snapshot: SimulationSnapshot
  activeSubsystem: SubsystemId
  hoveredWireId: string | null
  isExporting?: boolean
  onHoverWire: (wireId: string | null) => void
  onTriggerButton: () => void
}

const VIEWBOX_W = 1240
const VIEWBOX_H = 720

export const WiringCanvas: React.FC<WiringCanvasProps> = ({
  svgRef,
  snapshot,
  activeSubsystem,
  hoveredWireId,
  isExporting = false,
  onHoverWire,
  onTriggerButton,
}) => {
  const [zoom, setZoom] = useState<number>(1)
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState<boolean>(false)
  const [showCallouts, setShowCallouts] = useState<boolean>(true)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number }>({
    x: 0,
    y: 0,
    panX: 0,
    panY: 0,
  })

  const currentSubsystemMeta =
    SUBSYSTEM_VIEWS.find((v) => v.id === activeSubsystem) ?? SUBSYSTEM_VIEWS[0]

  const isModuleDimmed = (moduleKey: string) => {
    if (activeSubsystem === 'all') return false
    return !currentSubsystemMeta.activeModules.includes(moduleKey)
  }

  const hoveredWire: WireDefinition | null =
    WIRE_DEFINITIONS.find((w) => w.id === hoveredWireId) ?? null

  const handleZoomIn = () => setZoom((z) => Math.min(2.0, Number((z + 0.15).toFixed(2))))
  const handleZoomOut = () => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))
  const handleResetView = () => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const onNativeWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) > 0) {
        e.preventDefault()
        const delta = e.deltaY > 0 ? -0.08 : 0.08
        setZoom((z) => Math.max(0.65, Math.min(2.0, Number((z + delta).toFixed(2)))))
      }
    }
    el.addEventListener('wheel', onNativeWheel, { passive: false })
    return () => el.removeEventListener('wheel', onNativeWheel)
  }, [])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow direct click on SVG interactive controls or wires without dragging
    const target = e.target as HTMLElement | SVGElement
    if (target.closest('[role="button"]') || target.closest('[data-wire-hit="true"]')) {
      return
    }
    setIsDragging(true)
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return
    const dx = e.clientX - dragStartRef.current.x
    const dy = e.clientY - dragStartRef.current.y
    setPan({ x: dragStartRef.current.panX + dx, y: dragStartRef.current.panY + dy })
  }

  const handlePointerUp = () => setIsDragging(false)

  // Compute safe callout position inside SVG bounds when hovering a wire
  const renderWireCallout = (wire: WireDefinition) => {
    const cardW = 310
    const cardH = wire.caution ? 116 : 92
    let cx = wire.tooltipPos.x - cardW / 2
    let cy = wire.tooltipPos.y - cardH - 18

    // Clamp cleanly inside 1240 x 720 canvas
    if (cx < 20) cx = 20
    if (cx + cardW > VIEWBOX_W - 20) cx = VIEWBOX_W - cardW - 20
    if (cy < 18) cy = wire.tooltipPos.y + 20
    if (cy + cardH > VIEWBOX_H - 18) cy = VIEWBOX_H - cardH - 18

    return (
      <g style={{ pointerEvents: 'none' }}>
        {/* Leader line from wire anchor to callout */}
        <line
          x1={wire.tooltipPos.x}
          y1={wire.tooltipPos.y}
          x2={cx + cardW / 2}
          y2={cy > wire.tooltipPos.y ? cy : cy + cardH}
          stroke={wire.color}
          strokeWidth="1.6"
          strokeDasharray="4 3"
        />
        <circle
          cx={wire.tooltipPos.x}
          cy={wire.tooltipPos.y}
          r="5"
          fill={wire.color}
          stroke="#FFFFFF"
          strokeWidth="2"
        />

        {/* Callout Shadow + Dashed Blueprint Box */}
        <rect x={cx + 3} y={cy + 4} width={cardW} height={cardH} rx="12" fill="rgba(15,23,42,0.12)" />
        <rect
          x={cx}
          y={cy}
          width={cardW}
          height={cardH}
          rx="12"
          fill="#FFFDF8"
          stroke={wire.color}
          strokeWidth="1.8"
          strokeDasharray="6 3.5"
        />
        {/* Header color bar */}
        <circle cx={cx + 16} cy={cy + 20} r="5.5" fill={wire.color} />
        <text
          x={cx + 28}
          y={cy + 24}
          fontSize="11.5"
          fontWeight="800"
          fill="#1E3A8A"
          fontFamily="Noto Sans TC, sans-serif"
        >
          {wire.label}
        </text>
        <text
          x={cx + 16}
          y={cy + 43}
          fontSize="10"
          fontWeight="700"
          fill={wire.color}
          fontFamily="JetBrains Mono, monospace"
        >
          {wire.fromPin} ↔ {wire.toPin}  |  {wire.protocol}
        </text>

        {/* Description (wrapped manually onto 2 clean lines) */}
        <foreignObject x={cx + 14} y={cy + 49} width={cardW - 28} height={cardH - 54}>
          <div
            style={{
              fontSize: '10.5px',
              lineHeight: '1.42',
              color: '#334155',
              fontFamily: 'Noto Sans TC, sans-serif',
            }}
          >
            <div>{wire.description}</div>
            {wire.caution && (
              <div style={{ color: '#B45309', fontWeight: 700, marginTop: '3px' }}>
                ⚠ {wire.caution}
              </div>
            )}
          </div>
        </foreignObject>
      </g>
    )
  }

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col flex-1 min-h-[520px] xl:min-h-0 xl:h-full rounded-2xl border border-[#DDD5C5] bg-[#F9F7F2] shadow-sm overflow-hidden select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        setIsDragging(false)
        onHoverWire(null)
      }}
      style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
    >
      {/* Top-Left Floating Blueprint Sheet Metadata Pill */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[#1E3A8A]/35 bg-[#FFFDF8]/92 px-3 py-1.5 text-xs shadow-xs backdrop-blur-xs">
          <span className="h-2 w-2 rounded-full bg-[#1E3A8A]" />
          <span className="font-bold text-[#1E3A8A]">{currentSubsystemMeta.label}</span>
          <span className="hidden sm:inline text-slate-400">|</span>
          <span className="hidden sm:inline text-slate-600">{currentSubsystemMeta.description}</span>
        </div>
      </div>

      {/* Top-Right Hover Hint Pill */}
      <div className="pointer-events-none absolute top-3 right-3 z-10 hidden md:flex items-center gap-1.5 rounded-xl border border-[#DDD5C5] bg-white/85 px-2.5 py-1.5 text-[11px] font-medium text-slate-600 backdrop-blur-xs">
        <Move className="h-3.5 w-3.5 text-[#1E3A8A]" />
        <span>懸停導線檢視說明 • 拖曳平移 / 滾輪縮放</span>
      </div>

      {/* Main Zoomable/Pannable SVG Viewport */}
      <div className="flex-1 w-full h-full flex items-center justify-center overflow-hidden p-2 pt-11 pb-12">
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 140ms ease-out',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg
            ref={svgRef}
            id="crossing-wiring-svg"
            viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
            className="w-full h-full max-w-full max-h-full"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Warm Cream Blueprint Grid Patterns (baked into SVG for crisp 2x PNG export) */}
              <pattern id="bpMinorGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path
                  d="M 20 0 L 0 0 0 20"
                  fill="none"
                  stroke="#1E3A8A"
                  strokeOpacity="0.06"
                  strokeWidth="0.8"
                />
              </pattern>
              <pattern id="bpMajorGrid" width="100" height="100" patternUnits="userSpaceOnUse">
                <rect width="100" height="100" fill="url(#bpMinorGrid)" />
                <path
                  d="M 100 0 L 0 0 0 100"
                  fill="none"
                  stroke="#1E3A8A"
                  strokeOpacity="0.12"
                  strokeWidth="1.1"
                />
              </pattern>

              {/* Hardware Gradients */}
              <linearGradient id="unoBoardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1E40AF" />
                <stop offset="55%" stopColor="#1E3A8A" />
                <stop offset="100%" stopColor="#172554" />
              </linearGradient>

              <linearGradient id="metalGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#F1F5F9" />
                <stop offset="50%" stopColor="#CBD5E1" />
                <stop offset="100%" stopColor="#94A3B8" />
              </linearGradient>

              <linearGradient id="sg90BlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#1D4ED8" />
              </linearGradient>

              <radialGradient id="buzzerBodyGrad" cx="38%" cy="32%" r="70%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="65%" stopColor="#1E293B" />
                <stop offset="100%" stopColor="#0F172A" />
              </radialGradient>

              <linearGradient id="hcsrGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0284C7" />
                <stop offset="100%" stopColor="#0369A1" />
              </linearGradient>

              <linearGradient id="lcdBacklightGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1D4ED8" />
                <stop offset="100%" stopColor="#0F2D6B" />
              </linearGradient>

              {/* LED Radial Glow Filter */}
              <filter id="ledGlowFilter" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Wire Highlight Glow Filter */}
              <filter id="wireGlowFilter" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Clip path for diagonal red/white striped gate arm (aligned to pivotX=128, pivotY=196) */}
              <clipPath id="gateBeamClip">
                <rect x="128" y="189" width="114" height="14" rx="5" />
              </clipPath>
            </defs>

            {/* Blueprint Background + Subtle Outer Border */}
            <rect x="0" y="0" width={VIEWBOX_W} height={VIEWBOX_H} fill="#F9F7F2" />
            <rect x="0" y="0" width={VIEWBOX_W} height={VIEWBOX_H} fill="url(#bpMajorGrid)" />
            <rect
              x="14"
              y="14"
              width={VIEWBOX_W - 28}
              height={VIEWBOX_H - 28}
              rx="14"
              fill="none"
              stroke="#1E3A8A"
              strokeOpacity="0.16"
              strokeWidth="1.2"
              strokeDasharray="8 5"
            />

            {/* ==================== HARDWARE 2.5D MODULES ==================== */}
            <ServoGateSvg
              dimmed={isModuleDimmed('sg90')}
              gateAngle={snapshot.gateAngle}
              state={snapshot.state}
              showCallouts={showCallouts}
            />

            <BuzzerAndButtonSvg
              buzzerDimmed={isModuleDimmed('buzzer')}
              buttonDimmed={isModuleDimmed('button')}
              buzzerMode={snapshot.buzzerMode}
              buzzerPulseOn={snapshot.buzzerPulseOn}
              buttonPressed={snapshot.buttonPressed}
              onTriggerButton={onTriggerButton}
            />

            <UltrasonicSvg
              dimmed={isModuleDimmed('hcsr04')}
              distanceCm={snapshot.distanceCm}
            />

            <BreadboardLedsSvg
              dimmed={isModuleDimmed('breadboard')}
              leds={
                isExporting
                  ? {
                      green: snapshot.state === 0,
                      yellow: snapshot.state === 1,
                      red: snapshot.state === 2 || snapshot.state === 3,
                    }
                  : snapshot.leds
              }
            />

            <Lcd1602Svg
              dimmed={isModuleDimmed('lcd')}
              lcdLines={snapshot.lcdLines}
              state={snapshot.state}
            />

            <ArduinoUnoSvg
              dimmed={isModuleDimmed('uno')}
              activePinId={hoveredWireId}
              state={snapshot.state}
              simMillis={snapshot.simMillis}
            />

            {/* ==================== POWER BUS JUNCTION NODES ==================== */}
            <g opacity={hoveredWireId ? 0.25 : 0.9}>
              {/* 5V Rail Split Dots */}
              <circle cx="392" cy="500" r="4" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.2" />
              <circle cx="392" cy="308" r="4" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.2" />
              {/* GND Rail Split Dots */}
              <circle cx="402" cy="472" r="4" fill="#334155" stroke="#FFFFFF" strokeWidth="1.2" />
              <circle cx="402" cy="292" r="4" fill="#334155" stroke="#FFFFFF" strokeWidth="1.2" />
              <circle cx="878" cy="604" r="4" fill="#334155" stroke="#FFFFFF" strokeWidth="1.2" />
              <circle cx="878" cy="248" r="4" fill="#334155" stroke="#FFFFFF" strokeWidth="1.2" />
            </g>

            {/* ==================== COLOR-CODED BEZIER DUPONT WIRES ==================== */}
            <g id="wiring-layer">
              {WIRE_DEFINITIONS.map((wire) => {
                const inSubsystem = wire.subsystems.includes(activeSubsystem)
                const isHovered = hoveredWireId === wire.id
                const anyHovered = hoveredWireId !== null

                const baseOpacity = !inSubsystem
                  ? 0.1
                  : anyHovered
                    ? isHovered
                      ? 1
                      : 0.15
                    : wire.isPower
                      ? 0.72
                      : 0.95

                const strokeW = isHovered
                  ? 4.6
                  : wire.strokeWidth
                    ? wire.strokeWidth
                    : 3.1

                return (
                  <g
                    key={wire.id}
                    data-wire-hit="true"
                    style={{
                      opacity: baseOpacity,
                      transition: 'opacity 180ms ease',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={() => onHoverWire(wire.id)}
                    onMouseLeave={() => onHoverWire(null)}
                  >
                    {/* Wide invisible hit target so hovering any wire is effortless */}
                    <path
                      d={wire.path}
                      fill="none"
                      stroke="transparent"
                      strokeWidth="16"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Crisp white outer halo so wires read cleanly against the grid */}
                    <path
                      d={wire.path}
                      fill="none"
                      stroke="#F9F7F2"
                      strokeWidth={strokeW + 2.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={isHovered ? 0.95 : 0.75}
                    />

                    {/* Main Dupont Wire Stroke */}
                    <path
                      d={wire.path}
                      fill="none"
                      stroke={wire.color}
                      strokeWidth={strokeW}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={wire.dashed ? '7 4' : undefined}
                      filter={isHovered ? 'url(#wireGlowFilter)' : undefined}
                    />

                    {/* Animated Signal Flow Overlay when hovered */}
                    {isHovered && (
                      <path
                        d={wire.path}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        className="wire-flow-anim"
                      />
                    )}

                    {/* Highlighted Endpoint Rings */}
                    {isHovered && (
                      <>
                        <circle
                          cx={wire.startPoint.x}
                          cy={wire.startPoint.y}
                          r="7.5"
                          fill="none"
                          stroke={wire.color}
                          strokeWidth="2.4"
                        />
                        <circle
                          cx={wire.endPoint.x}
                          cy={wire.endPoint.y}
                          r="7.5"
                          fill="none"
                          stroke={wire.color}
                          strokeWidth="2.4"
                        />
                      </>
                    )}
                  </g>
                )
              })}
            </g>

            {/* ==================== COMPACT WIRE PIN TAGS (When showCallouts ON & not hovering) ==================== */}
            {showCallouts && !hoveredWire && (
              <g style={{ pointerEvents: 'none' }}>
                {[
                  { x: 446, y: 344, text: 'D9 PWM 橘線', color: '#EA580C', sub: 'actuator_lcd' },
                  { x: 528, y: 288, text: 'D8 蜂鳴器', color: '#BE185D', sub: 'signals' },
                  { x: 822, y: 278, text: 'D5 按鈕', color: '#6D28D9', sub: 'sensors' },
                  { x: 564, y: 681, text: 'A4 SDA / A5 SCL (I2C)', color: '#1D4ED8', sub: 'actuator_lcd' },
                ]
                  .filter((tag) => activeSubsystem === 'all' || activeSubsystem === tag.sub)
                  .map((tag) => (
                    <g key={tag.text}>
                      <rect
                        x={tag.x - 46}
                        y={tag.y - 10}
                        width={tag.text.length > 10 ? 128 : 92}
                        height="19"
                        rx="9.5"
                        fill="#FFFDF8"
                        stroke={tag.color}
                        strokeWidth="1.1"
                        strokeDasharray="3 2"
                      />
                      <text
                        x={tag.x - 46 + (tag.text.length > 10 ? 64 : 46)}
                        y={tag.y + 3}
                        textAnchor="middle"
                        fontSize="8.5"
                        fontWeight="700"
                        fill={tag.color}
                        fontFamily="JetBrains Mono, Noto Sans TC, sans-serif"
                      >
                        {tag.text}
                      </text>
                    </g>
                  ))}
              </g>
            )}

            {/* ==================== HOVERED WIRE DASHED CALLOUT CARD ==================== */}
            {hoveredWire && renderWireCallout(hoveredWire)}

            {/* Blueprint Bottom-Right Sheet Legend Stamp */}
            <g transform="translate(888, 660)" style={{ pointerEvents: 'none' }}>
              <rect
                x="0"
                y="0"
                width="318"
                height="38"
                rx="8"
                fill="#FFFDF8"
                stroke="#1E3A8A"
                strokeOpacity="0.28"
                strokeWidth="1.1"
              />
              <text
                x="12"
                y="16"
                fontSize="9.5"
                fontWeight="800"
                fill="#1E3A8A"
                fontFamily="Noto Sans TC, sans-serif"
              >
                鄉間平交道智慧柵欄系統 • Arduino Uno 工程接線圖
              </text>
              <text
                x="12"
                y="30"
                fontSize="8.5"
                fontWeight="600"
                fill="#64748B"
                fontFamily="JetBrains Mono, monospace"
              >
                D2-D4:LED | D5:BTN | D6-D7:SONAR | D8:BZR | D9:SG90 | A4-A5:I2C
              </text>
            </g>
          </svg>
        </div>
      </div>

      {/* Bottom Floating Canvas Zoom / Reset / Callout Control Bar */}
      <div
        className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 rounded-full border border-[#D8CEBC] bg-white/95 px-2.5 py-1.5 shadow-md backdrop-blur-xs"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleZoomOut}
          title="縮小畫布"
          className="flex h-7 w-7 items-center justify-center rounded-full text-slate-700 hover:bg-[#1E3A8A]/10 hover:text-[#1E3A8A] transition-colors cursor-pointer"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <span className="min-w-[46px] text-center font-mono text-xs font-bold text-[#1E3A8A]">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={handleZoomIn}
          title="放大畫布"
          className="flex h-7 w-7 items-center justify-center rounded-full text-slate-700 hover:bg-[#1E3A8A]/10 hover:text-[#1E3A8A] transition-colors cursor-pointer"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <div className="mx-1 h-4 w-px bg-slate-200" />
        <button
          type="button"
          onClick={handleResetView}
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-[#1E3A8A]/10 hover:text-[#1E3A8A] transition-colors cursor-pointer"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span>重置視角</span>
        </button>
        <div className="mx-1 h-4 w-px bg-slate-200" />
        <button
          type="button"
          onClick={() => setShowCallouts((v) => !v)}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
            showCallouts
              ? 'bg-[#1E3A8A]/10 text-[#1E3A8A]'
              : 'text-slate-500 hover:bg-slate-100'
          }`}
        >
          {showCallouts ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          <span>標註框</span>
        </button>
      </div>
    </div>
  )
}
