import React from 'react'
import { PIN_COORDS } from '../../data/hardwareData'
import type { CrossingState } from '../../types/system'

interface Lcd1602SvgProps {
  dimmed: boolean
  lcdLines: [string, string]
  state: CrossingState
}

export const Lcd1602Svg: React.FC<Lcd1602SvgProps> = ({ dimmed, lcdLines, state }) => {
  // Subtle state-reactive screen highlight border while keeping classic crisp I2C 1602 blue backlight
  const screenBorder =
    state === 2 ? '#EF4444' : state === 1 ? '#F59E0B' : state === 3 ? '#60A5FA' : '#34D399'

  return (
    <g
      id="module-lcd"
      style={{
        opacity: dimmed ? 0.22 : 1,
        transition: 'opacity 220ms ease',
      }}
    >
      {/* 2.5D Card Container */}
      <rect x="38" y="412" width="330" height="218" rx="14" fill="rgba(30, 58, 138, 0.08)" />
      <rect
        x="34"
        y="406"
        width="330"
        height="218"
        rx="14"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="1.6"
      />

      {/* Module Header */}
      <rect x="34" y="406" width="330" height="30" rx="14" fill="#EFF6FF" />
      <rect x="34" y="424" width="330" height="12" fill="#EFF6FF" />
      <line x1="34" y1="436" x2="364" y2="436" stroke="#DBEAFE" strokeWidth="1.2" />
      <circle cx="50" cy="421" r="4.5" fill="#2563EB" />
      <text
        x="61"
        y="425"
        fontSize="11.5"
        fontWeight="700"
        fill="#1E3A8A"
        fontFamily="Noto Sans TC, sans-serif"
      >
        I2C 1602 LCD 顯示器
      </text>
      <text
        x="352"
        y="425"
        textAnchor="end"
        fontSize="9.5"
        fontWeight="700"
        fill="#1D4ED8"
        fontFamily="JetBrains Mono, monospace"
      >
        A4/A5 (0x27)
      </text>

      {/* 2.5D LCD PCB Board */}
      <rect x="48" y="454" width="262" height="134" rx="10" fill="#0F172A" />
      <rect
        x="48"
        y="448"
        width="262"
        height="134"
        rx="10"
        fill="#14532D"
        stroke="#052E16"
        strokeWidth="1.6"
      />

      {/* 4 Brass Mounting Holes */}
      {[
        [59, 459],
        [299, 459],
        [59, 571],
        [299, 571],
      ].map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="4.2" fill="#FDE68A" stroke="#92400E" strokeWidth="1.2" />
      ))}

      {/* Dark Metal Bezel */}
      <rect x="64" y="466" width="230" height="96" rx="6" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />

      {/* Luminous Backlit 16x2 Character Display */}
      <rect
        x="72"
        y="474"
        width="214"
        height="80"
        rx="4"
        fill="url(#lcdBacklightGrad)"
        stroke={screenBorder}
        strokeWidth="1.8"
      />

      {/* Subtle 16x2 character cell grid hint */}
      <line x1="78" y1="514" x2="280" y2="514" stroke="rgba(255,255,255,0.14)" strokeWidth="1" strokeDasharray="4 4" />

      {/* Live 2-Line Monospace LCD Text */}
      <text
        x="179"
        y="504"
        textAnchor="middle"
        fontSize="16"
        fontWeight="700"
        fill="#F0F9FF"
        letterSpacing="1.6"
        fontFamily="JetBrains Mono, monospace"
      >
        {lcdLines[0]}
      </text>
      <text
        x="179"
        y="539"
        textAnchor="middle"
        fontSize="15.5"
        fontWeight="700"
        fill="#BAE6FD"
        letterSpacing="1.4"
        fontFamily="JetBrains Mono, monospace"
      >
        {lcdLines[1]}
      </text>

      {/* Bottom caption badge */}
      <text
        x="179"
        y="605"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="600"
        fill="#475569"
        fontFamily="Noto Sans TC, sans-serif"
      >
        PCF8574 I2C 轉接板：僅佔用 2 支類比通訊腳（節省 4~6 支數位腳）
      </text>

      {/* Right-Side I2C 4-Pin Backpack Strip aligned to PIN_COORDS */}
      <rect x="312" y="458" width="44" height="114" rx="5" fill="#1E293B" />
      {[
        { coord: PIN_COORDS.lcd_gnd, label: 'GND', color: '#475569' },
        { coord: PIN_COORDS.lcd_vcc, label: 'VCC', color: '#EF4444' },
        { coord: PIN_COORDS.lcd_sda, label: 'SDA', color: '#2563EB' },
        { coord: PIN_COORDS.lcd_scl, label: 'SCL', color: '#4F46E5' },
      ].map((p) => (
        <g key={p.label}>
          <text
            x={p.coord.x - 12}
            y={p.coord.y + 3}
            textAnchor="end"
            fontSize="8.5"
            fontWeight="700"
            fill="#E2E8F0"
            fontFamily="JetBrains Mono, monospace"
          >
            {p.label}
          </text>
          <circle cx={p.coord.x} cy={p.coord.y} r="5.5" fill={p.color} stroke="#FFFFFF" strokeWidth="1.5" />
        </g>
      ))}
    </g>
  )
}
