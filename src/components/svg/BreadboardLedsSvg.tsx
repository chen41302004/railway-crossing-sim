import React from 'react'
import { PIN_COORDS } from '../../data/hardwareData'

interface BreadboardLedsSvgProps {
  dimmed: boolean
  leds: {
    green: boolean
    yellow: boolean
    red: boolean
  }
}

export const BreadboardLedsSvg: React.FC<BreadboardLedsSvgProps> = ({ dimmed, leds }) => {
  const channels = [
    {
      id: 'red',
      label: '紅燈（禁止／閃爍）',
      pinTag: 'D4',
      y: PIN_COORDS.bb_led_red.y,
      on: leds.red,
      offFill: '#991B1B',
      onFill: '#EF4444',
      glowColor: '#DC2626',
      ringStroke: '#FCA5A5',
    },
    {
      id: 'yellow',
      label: '黃燈（列車預警）',
      pinTag: 'D3',
      y: PIN_COORDS.bb_led_yellow.y,
      on: leds.yellow,
      offFill: '#92400E',
      onFill: '#FACC15',
      glowColor: '#F59E0B',
      ringStroke: '#FDE68A',
    },
    {
      id: 'green',
      label: '綠燈（平時通行）',
      pinTag: 'D2',
      y: PIN_COORDS.bb_led_green.y,
      on: leds.green,
      offFill: '#166534',
      onFill: '#22C55E',
      glowColor: '#16A34A',
      ringStroke: '#BBF7D0',
    },
  ]

  return (
    <g
      id="module-breadboard"
      style={{
        opacity: dimmed ? 0.22 : 1,
        transition: 'opacity 220ms ease',
      }}
    >
      {/* 2.5D Outer Module Card */}
      <rect x="896" y="268" width="314" height="380" rx="14" fill="rgba(30, 58, 138, 0.08)" />
      <rect
        x="892"
        y="262"
        width="314"
        height="380"
        rx="14"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="1.6"
      />

      {/* Header */}
      <rect x="892" y="262" width="314" height="32" rx="14" fill="#F0FDF4" />
      <rect x="892" y="282" width="314" height="12" fill="#F0FDF4" />
      <line x1="892" y1="294" x2="1206" y2="294" stroke="#DCFCE7" strokeWidth="1.2" />
      <circle cx="908" cy="278" r="4.5" fill="#16A34A" />
      <text
        x="919"
        y="282"
        fontSize="11.5"
        fontWeight="700"
        fill="#1E3A8A"
        fontFamily="Noto Sans TC, sans-serif"
      >
        迷你麵包板（三色 LED + 220Ω 電阻）
      </text>

      {/* 2.5D Ivory Mini Breadboard */}
      <rect x="910" y="314" width="280" height="312" rx="10" fill="#D6CFC0" />
      <rect
        x="908"
        y="308"
        width="280"
        height="312"
        rx="10"
        fill="#FAF7F0"
        stroke="#C7BEAB"
        strokeWidth="1.5"
      />

      {/* Subtle decorative breadboard pin grid dots */}
      {Array.from({ length: 14 }).map((_, r) =>
        Array.from({ length: 8 }).map((__, c) => (
          <rect
            key={`${r}-${c}`}
            x={934 + c * 24}
            y={324 + r * 20}
            width="4"
            height="4"
            rx="0.8"
            fill="#E2DACB"
          />
        )),
      )}

      {/* Right-Side Blue GND (-) Power Bus Rail */}
      <line x1="1164" y1="322" x2="1164" y2="600" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
      <text
        x="1164"
        y="319"
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="800"
        fill="#1D4ED8"
        fontFamily="JetBrains Mono, monospace"
      >
        GND (-)
      </text>

      {/* Internal jumper trace from Blue GND rail bottom to bb_gnd exit socket */}
      <path
        d={`M 1164 594 L ${PIN_COORDS.bb_gnd.x} ${PIN_COORDS.bb_gnd.y}`}
        fill="none"
        stroke="#334155"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="1164" cy="594" r="4" fill="#334155" />
      <circle cx={PIN_COORDS.bb_gnd.x} cy={PIN_COORDS.bb_gnd.y} r="5.5" fill="#334155" stroke="#FFFFFF" strokeWidth="1.5" />
      <text
        x="1040"
        y="588"
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="700"
        fill="#334155"
        fontFamily="JetBrains Mono, monospace"
      >
        共地負極軌 → Arduino GND
      </text>

      {/* Three LED + 220Ω Series Resistor Channels */}
      {channels.map((ch) => (
        <g key={ch.id}>
          {/* Channel Label */}
          <text
            x="934"
            y={ch.y - 24}
            fontSize="9.5"
            fontWeight="700"
            fill="#334155"
            fontFamily="Noto Sans TC, sans-serif"
          >
            {ch.label}
          </text>
          <text
            x="1146"
            y={ch.y - 24}
            textAnchor="end"
            fontSize="8.5"
            fontWeight="700"
            fill={ch.on ? ch.glowColor : '#94A3B8'}
            fontFamily="JetBrains Mono, monospace"
          >
            {ch.on ? '● HIGH' : '○ LOW'}
          </text>

          {/* Copper breadboard trace from Input Socket -> LED -> 220Ω -> GND Rail */}
          <line
            x1={PIN_COORDS.bb_led_red.x}
            y1={ch.y}
            x2="972"
            y2={ch.y}
            stroke={ch.glowColor}
            strokeWidth="2.5"
          />
          <line x1="1008" y1={ch.y} x2="1050" y2={ch.y} stroke="#64748B" strokeWidth="2.2" />
          <line x1="1116" y1={ch.y} x2="1164" y2={ch.y} stroke="#64748B" strokeWidth="2.2" />
          <circle cx="1164" cy={ch.y} r="4" fill="#2563EB" />

          {/* Input Tie-Point Socket */}
          <circle
            cx={PIN_COORDS.bb_led_red.x}
            cy={ch.y}
            r="5.5"
            fill={ch.glowColor}
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <text
            x={PIN_COORDS.bb_led_red.x + 12}
            y={ch.y - 8}
            fontSize="8.5"
            fontWeight="800"
            fill={ch.glowColor}
            fontFamily="JetBrains Mono, monospace"
          >
            {ch.pinTag}
          </text>

          {/* 5mm LED Dome with Live Radial Glow Halo */}
          {ch.on && (
            <circle
              cx="990"
              cy={ch.y}
              r="26"
              fill={ch.glowColor}
              opacity="0.34"
              filter="url(#ledGlowFilter)"
            />
          )}
          <circle
            cx="990"
            cy={ch.y}
            r="16"
            fill={ch.on ? ch.onFill : ch.offFill}
            stroke={ch.on ? ch.ringStroke : '#475569'}
            strokeWidth={ch.on ? 2.4 : 1.4}
          />
          {/* Specular Glass Highlight on LED Dome */}
          <ellipse
            cx="985"
            cy={ch.y - 5}
            rx="5"
            ry="3"
            fill="#FFFFFF"
            opacity={ch.on ? 0.85 : 0.35}
          />
          <text
            x="972"
            y={ch.y + 14}
            fontSize="7.5"
            fontWeight="700"
            fill="#64748B"
            fontFamily="JetBrains Mono, monospace"
          >
            +
          </text>

          {/* Axial 220Ω Resistor (Red - Red - Brown - Gold bands) */}
          <g transform={`translate(1050, ${ch.y - 8})`}>
            <rect
              x="0"
              y="0"
              width="66"
              height="16"
              rx="6"
              fill="#F3DFC1"
              stroke="#B08D57"
              strokeWidth="1.2"
            />
            {/* Color bands: 2 (Red), 2 (Red), ×10 (Brown), ±5% (Gold) */}
            <rect x="11" y="0.5" width="5.5" height="15" fill="#DC2626" />
            <rect x="22" y="0.5" width="5.5" height="15" fill="#DC2626" />
            <rect x="33" y="0.5" width="5.5" height="15" fill="#78350F" />
            <rect x="50" y="0.5" width="4.5" height="15" fill="#D97706" />
            <text
              x="33"
              y="28"
              textAnchor="middle"
              fontSize="8.5"
              fontWeight="700"
              fill="#78350F"
              fontFamily="JetBrains Mono, monospace"
            >
              220Ω 限流
            </text>
          </g>
        </g>
      ))}
    </g>
  )
}
