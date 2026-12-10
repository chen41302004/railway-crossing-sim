import React from 'react'
import { PIN_COORDS } from '../../data/hardwareData'
import type { CrossingState } from '../../types/system'

interface ArduinoUnoSvgProps {
  dimmed: boolean
  activePinId: string | null
  state: CrossingState
  simMillis: number
}

const TOP_PINS: { label: string; x: number; active?: boolean; color?: string; pinKey?: string }[] = [
  { label: '13', x: 464 },
  { label: '12', x: 486 },
  { label: '11', x: 508 },
  { label: '10', x: 530 },
  { label: '~9', x: PIN_COORDS.uno_d9.x, active: true, color: '#F97316', pinKey: 'D9' },
  { label: '8', x: PIN_COORDS.uno_d8.x, active: true, color: '#DB2777', pinKey: 'D8' },
  { label: '7', x: PIN_COORDS.uno_d7.x, active: true, color: '#0D9488', pinKey: 'D7' },
  { label: '~6', x: PIN_COORDS.uno_d6.x, active: true, color: '#0284C7', pinKey: 'D6' },
  { label: '~5', x: PIN_COORDS.uno_d5.x, active: true, color: '#7C3AED', pinKey: 'D5' },
  { label: '4', x: PIN_COORDS.uno_d4.x, active: true, color: '#DC2626', pinKey: 'D4' },
  { label: '~3', x: PIN_COORDS.uno_d3.x, active: true, color: '#D97706', pinKey: 'D3' },
  { label: '2', x: PIN_COORDS.uno_d2.x, active: true, color: '#16A34A', pinKey: 'D2' },
  { label: '1', x: 758 },
  { label: '0', x: 780 },
]

const BOTTOM_PINS: { label: string; sub?: string; x: number; active?: boolean; color?: string }[] = [
  { label: '3.3V', x: 496 },
  { label: '5V', x: PIN_COORDS.uno_5v.x, active: true, color: '#EF4444' },
  { label: 'GND', x: PIN_COORDS.uno_gnd1.x, active: true, color: '#334155' },
  { label: 'GND', x: PIN_COORDS.uno_gnd2.x, active: true, color: '#334155' },
  { label: 'VIN', x: 600 },
  { label: 'A0', x: 636 },
  { label: 'A1', x: 660 },
  { label: 'A2', x: 684 },
  { label: 'A3', x: 708 },
  { label: 'A4', sub: 'SDA', x: PIN_COORDS.uno_a4.x, active: true, color: '#2563EB' },
  { label: 'A5', sub: 'SCL', x: PIN_COORDS.uno_a5.x, active: true, color: '#4F46E5' },
]

export const ArduinoUnoSvg: React.FC<ArduinoUnoSvgProps> = ({
  dimmed,
  activePinId,
  state,
  simMillis,
}) => {
  const txBlink = Math.floor(simMillis / 380) % 2 === 0

  return (
    <g
      id="module-uno"
      style={{
        opacity: dimmed ? 0.25 : 1,
        transition: 'opacity 220ms ease',
      }}
    >
      {/* Ground drop shadow */}
      <rect x="410" y="394" width="400" height="220" rx="14" fill="rgba(15, 23, 42, 0.12)" />

      {/* 2.5D Extruded PCB Side Depth */}
      <rect x="404" y="392" width="400" height="218" rx="12" fill="#132660" />

      {/* Main Arduino Uno R3 Deep Blue PCB */}
      <rect
        x="404"
        y="382"
        width="400"
        height="218"
        rx="12"
        fill="url(#unoBoardGrad)"
        stroke="#0F1F4E"
        strokeWidth="2"
      />

      {/* Subtle silkscreen border */}
      <rect
        x="413"
        y="390"
        width="382"
        height="202"
        rx="8"
        fill="none"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="1"
        strokeDasharray="4 3"
      />

      {/* Mounting Holes */}
      {[
        [424, 402],
        [786, 402],
        [424, 580],
        [786, 580],
      ].map(([cx, cy], idx) => (
        <g key={idx}>
          <circle cx={cx} cy={cy} r="6.5" fill="#F9F7F2" stroke="#93C5FD" strokeWidth="1.5" />
          <circle cx={cx} cy={cy} r="3.5" fill="#CBD5E1" />
        </g>
      ))}

      {/* Metallic USB-B Connector (Left Top) */}
      <g>
        <rect x="382" y="418" width="48" height="46" rx="4" fill="#64748B" />
        <rect
          x="382"
          y="413"
          width="48"
          height="46"
          rx="4"
          fill="url(#metalGrad)"
          stroke="#475569"
          strokeWidth="1.5"
        />
        <line x1="392" y1="413" x2="392" y2="459" stroke="#94A3B8" strokeWidth="1" />
        <text
          x="406"
          y="440"
          textAnchor="middle"
          fontSize="9"
          fontWeight="700"
          fill="#334155"
          fontFamily="JetBrains Mono, monospace"
        >
          USB
        </text>
      </g>

      {/* Black DC Power Barrel Jack (Left Bottom) */}
      <g>
        <rect x="384" y="534" width="46" height="38" rx="4" fill="#0F172A" />
        <rect
          x="384"
          y="529"
          width="46"
          height="38"
          rx="4"
          fill="#1E293B"
          stroke="#334155"
          strokeWidth="1.5"
        />
        <text
          x="407"
          y="551"
          textAnchor="middle"
          fontSize="8"
          fontWeight="600"
          fill="#94A3B8"
          fontFamily="JetBrains Mono, monospace"
        >
          7-12V
        </text>
      </g>

      {/* Reset Button */}
      <g transform="translate(442, 412)">
        <rect x="0" y="0" width="16" height="16" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="1" />
        <circle cx="8" cy="8" r="4.5" fill="#DC2626" />
      </g>

      {/* Brand Silkscreen */}
      <text
        x="450"
        y="464"
        fontSize="15"
        fontWeight="800"
        fill="#FFFFFF"
        letterSpacing="0.8"
        fontFamily="JetBrains Mono, monospace"
      >
        ARDUINO UNO R3
      </text>
      <text
        x="450"
        y="480"
        fontSize="9.5"
        fontWeight="500"
        fill="#BFDBFE"
        fontFamily="Noto Sans TC, sans-serif"
      >
        智慧平交道主控板（millis 非阻塞核心）
      </text>

      {/* Status LEDs on Uno */}
      <g transform="translate(452, 492)">
        <circle cx="6" cy="6" r="3.5" fill="#22C55E" />
        <text x="14" y="9" fontSize="8" fill="#E2E8F0" fontFamily="JetBrains Mono, monospace">
          ON
        </text>
        <circle
          cx="44"
          cy="6"
          r="3.5"
          fill={state === 2 ? '#EF4444' : txBlink ? '#FBBF24' : '#475569'}
        />
        <text x="52" y="9" fontSize="8" fill="#E2E8F0" fontFamily="JetBrains Mono, monospace">
          TX/RUN
        </text>
      </g>

      {/* ATmega328P-PU 28-pin DIP Chip */}
      <g transform="translate(556, 488)">
        {/* IC Pins */}
        {Array.from({ length: 14 }).map((_, i) => (
          <g key={i}>
            <rect x={8 + i * 11.5} y="-4" width="4" height="6" fill="#CBD5E1" rx="1" />
            <rect x={8 + i * 11.5} y="42" width="4" height="6" fill="#CBD5E1" rx="1" />
          </g>
        ))}
        {/* Chip Body */}
        <rect
          x="0"
          y="0"
          width="174"
          height="44"
          rx="4"
          fill="#0F172A"
          stroke="#334155"
          strokeWidth="1.5"
        />
        {/* Orientation Notch */}
        <path d="M 0 15 A 7 7 0 0 1 0 29" fill="#1E293B" stroke="#475569" strokeWidth="1" />
        <text
          x="87"
          y="20"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="#CBD5E1"
          fontFamily="JetBrains Mono, monospace"
        >
          ATmega328P-PU
        </text>
        <text
          x="87"
          y="33"
          textAnchor="middle"
          fontSize="8"
          fill="#94A3B8"
          fontFamily="JetBrains Mono, monospace"
        >
          16MHz • ZERO PIN CONFLICT
        </text>
      </g>

      {/* 16MHz Crystal Oscillator */}
      <rect x="498" y="510" width="28" height="12" rx="6" fill="#CBD5E1" stroke="#64748B" strokeWidth="1" />

      {/* Top Digital Female Header Strip */}
      <rect x="454" y="388" width="136" height="16" rx="2.5" fill="#0F172A" />
      <rect x="604" y="388" width="186" height="16" rx="2.5" fill="#0F172A" />
      <text
        x="622"
        y="436"
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="700"
        fill="#93C5FD"
        letterSpacing="1.2"
        fontFamily="JetBrains Mono, monospace"
      >
        DIGITAL (PWM ~)
      </text>

      {TOP_PINS.map((pin) => {
        const isHighlighted = activePinId && pin.pinKey && activePinId.includes(pin.pinKey.toLowerCase())
        return (
          <g key={pin.label}>
            <rect
              x={pin.x - 5}
              y={391}
              width="10"
              height="10"
              rx="1.5"
              fill={pin.active ? pin.color : '#334155'}
              stroke={isHighlighted ? '#FFFFFF' : pin.active ? '#FFFFFF' : '#475569'}
              strokeWidth={isHighlighted ? 2.2 : pin.active ? 1.2 : 0.8}
            />
            <circle cx={pin.x} cy={396} r="2.1" fill="#0F172A" />
            <text
              x={pin.x}
              y={418}
              textAnchor="middle"
              fontSize={pin.active ? '9.5' : '8'}
              fontWeight={pin.active ? '800' : '500'}
              fill={pin.active ? '#FFFFFF' : '#93C5FD'}
              fontFamily="JetBrains Mono, monospace"
            >
              {pin.label}
            </text>
          </g>
        )
      })}

      {/* Bottom Power & Analog Header Strips */}
      <rect x="484" y="578" width="128" height="16" rx="2.5" fill="#0F172A" />
      <rect x="624" y="578" width="146" height="16" rx="2.5" fill="#0F172A" />
      <text
        x="548"
        y="557"
        textAnchor="middle"
        fontSize="8"
        fontWeight="700"
        fill="#93C5FD"
        letterSpacing="1"
        fontFamily="JetBrains Mono, monospace"
      >
        POWER
      </text>
      <text
        x="697"
        y="557"
        textAnchor="middle"
        fontSize="8"
        fontWeight="700"
        fill="#93C5FD"
        letterSpacing="1"
        fontFamily="JetBrains Mono, monospace"
      >
        ANALOG IN / I2C
      </text>

      {BOTTOM_PINS.map((pin, idx) => (
        <g key={`${pin.label}-${idx}`}>
          <rect
            x={pin.x - 5}
            y={581}
            width="10"
            height="10"
            rx="1.5"
            fill={pin.active ? pin.color : '#334155'}
            stroke={pin.active ? '#FFFFFF' : '#475569'}
            strokeWidth={pin.active ? 1.2 : 0.8}
          />
          <circle cx={pin.x} cy={586} r="2.1" fill="#0F172A" />
          <text
            x={pin.x}
            y={571}
            textAnchor="middle"
            fontSize={pin.active ? '8.5' : '7.5'}
            fontWeight={pin.active ? '800' : '500'}
            fill={pin.active ? '#FFFFFF' : '#93C5FD'}
            fontFamily="JetBrains Mono, monospace"
          >
            {pin.label}
          </text>
          {pin.sub && (
            <text
              x={pin.x}
              y={547}
              textAnchor="middle"
              fontSize="7.5"
              fontWeight="700"
              fill="#FDE047"
              fontFamily="JetBrains Mono, monospace"
            >
              {pin.sub}
            </text>
          )}
        </g>
      ))}
    </g>
  )
}
