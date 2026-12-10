import React from 'react'
import { PIN_COORDS } from '../../data/hardwareData'

interface UltrasonicSvgProps {
  dimmed: boolean
  distanceCm: number
}

export const UltrasonicSvg: React.FC<UltrasonicSvgProps> = ({ dimmed, distanceCm }) => {
  // Map distanceCm (5..80) to miniature train X position inside track strip (636..804)
  const clamped = Math.max(5, Math.min(80, distanceCm))
  const ratio = (clamped - 5) / 75
  const trainX = 640 + ratio * 158
  const isDanger = clamped <= 25
  const isWarning = clamped > 25 && clamped <= 50
  const badgeBg = isDanger ? '#FEE2E2' : isWarning ? '#FEF3C7' : '#DCFCE7'
  const badgeStroke = isDanger ? '#DC2626' : isWarning ? '#D97706' : '#16A34A'
  const badgeText = isDanger ? '#B91C1C' : isWarning ? '#B45309' : '#15803D'

  return (
    <g
      id="module-hcsr04"
      style={{
        opacity: dimmed ? 0.22 : 1,
        transition: 'opacity 220ms ease',
      }}
    >
      {/* 2.5D Module Card Container */}
      <rect x="586" y="42" width="284" height="190" rx="14" fill="rgba(30, 58, 138, 0.08)" />
      <rect
        x="582"
        y="36"
        width="284"
        height="190"
        rx="14"
        fill="#FFFFFF"
        stroke={isDanger ? '#DC2626' : '#CBD5E1'}
        strokeWidth={isDanger ? 2 : 1.6}
      />

      {/* Header */}
      <rect x="582" y="36" width="284" height="30" rx="14" fill="#F0F9FF" />
      <rect x="582" y="54" width="284" height="12" fill="#F0F9FF" />
      <line x1="582" y1="66" x2="866" y2="66" stroke="#E0F2FE" strokeWidth="1.2" />
      <circle cx="598" cy="51" r="4.5" fill="#0284C7" />
      <text
        x="609"
        y="55"
        fontSize="11.5"
        fontWeight="700"
        fill="#1E3A8A"
        fontFamily="Noto Sans TC, sans-serif"
      >
        HC-SR04 超音波列車偵測
      </text>
      <text
        x="856"
        y="55"
        textAnchor="end"
        fontSize="9.5"
        fontWeight="700"
        fill="#0369A1"
        fontFamily="JetBrains Mono, monospace"
      >
        D6 / D7
      </text>

      {/* Live Railway Track Strip & Ultrasonic Wave Radar */}
      <g>
        <rect
          x="596"
          y="74"
          width="256"
          height="42"
          rx="8"
          fill="#F8FAFC"
          stroke="#E2E8F0"
          strokeWidth="1.1"
        />
        {/* Rail ties */}
        <line x1="610" y1="106" x2="844" y2="106" stroke="#94A3B8" strokeWidth="2" />
        {Array.from({ length: 14 }).map((_, i) => (
          <line
            key={i}
            x1={614 + i * 17}
            y1="103"
            x2={614 + i * 17}
            y2="110"
            stroke="#CBD5E1"
            strokeWidth="2"
          />
        ))}
        {/* Threshold zone markers (25cm & 50cm) */}
        <line x1="682" y1="77" x2="682" y2="113" stroke="#DC2626" strokeWidth="1" strokeDasharray="2 2" opacity="0.55" />
        <line x1="735" y1="77" x2="735" y2="113" stroke="#D97706" strokeWidth="1" strokeDasharray="2 2" opacity="0.55" />

        {/* Sensor Emitter Point on Left */}
        <rect x="602" y="84" width="12" height="20" rx="2" fill="#0284C7" />

        {/* Pulsing Ultrasonic Wave Arcs */}
        {[14, 24, 34].map((r, idx) => (
          <path
            key={idx}
            d={`M ${616 + r * 0.5} ${94 - r * 0.34} A ${r} ${r} 0 0 1 ${616 + r * 0.5} ${94 + r * 0.34}`}
            fill="none"
            stroke={isDanger ? '#DC2626' : '#0284C7'}
            strokeWidth="1.6"
            strokeDasharray="3 2"
            className="ultrasonic-arc"
            opacity={0.85 - idx * 0.2}
          />
        ))}

        {/* Stylized Miniature Train responding to distanceCm */}
        <g transform={`translate(${trainX}, 83)`}>
          <rect
            x="0"
            y="0"
            width="44"
            height="19"
            rx="4"
            fill={isDanger ? '#DC2626' : isWarning ? '#D97706' : '#1E3A8A'}
          />
          {/* Front headlight */}
          <circle cx="3" cy="13" r="2.2" fill="#FEF08A" />
          {/* Train Windows */}
          <rect x="9" y="4" width="8" height="6" rx="1.5" fill="#E0F2FE" />
          <rect x="20" y="4" width="8" height="6" rx="1.5" fill="#E0F2FE" />
          <rect x="31" y="4" width="8" height="6" rx="1.5" fill="#E0F2FE" />
          {/* Wheels */}
          <circle cx="10" cy="21" r="3" fill="#334155" />
          <circle cx="34" cy="21" r="3" fill="#334155" />
        </g>

        {/* Live Distance Pill */}
        <rect
          x="788"
          y="76"
          width="60"
          height="19"
          rx="9.5"
          fill={badgeBg}
          stroke={badgeStroke}
          strokeWidth="1.1"
        />
        <text
          x="818"
          y="89"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="800"
          fill={badgeText}
          fontFamily="JetBrains Mono, monospace"
        >
          {clamped} cm
        </text>
      </g>

      {/* 2.5D HC-SR04 Blue PCB */}
      <g>
        <rect x="614" y="128" width="218" height="72" rx="8" fill="#075985" />
        <rect
          x="614"
          y="123"
          width="218"
          height="72"
          rx="8"
          fill="url(#hcsrGrad)"
          stroke="#0369A1"
          strokeWidth="1.5"
        />
        {/* Twin Metallic Ultrasonic Transducers (T & R) */}
        {[
          { cx: 662, tag: 'T' },
          { cx: 784, tag: 'R' },
        ].map((tr) => (
          <g key={tr.tag}>
            <circle cx={tr.cx} cy="159" r="26" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.8" />
            <circle cx={tr.cx} cy="159" r="20" fill="#94A3B8" stroke="#475569" strokeWidth="1" />
            <circle cx={tr.cx} cy="159" r="14" fill="#334155" />
            <circle cx={tr.cx} cy="159" r="9" fill="#64748B" opacity="0.6" />
            <text
              x={tr.cx}
              y="163"
              textAnchor="middle"
              fontSize="10"
              fontWeight="800"
              fill="#F8FAFC"
              fontFamily="JetBrains Mono, monospace"
            >
              {tr.tag}
            </text>
          </g>
        ))}

        {/* Center Quartz Oscillator & Silkscreen */}
        <rect x="708" y="132" width="30" height="12" rx="6" fill="#E2E8F0" stroke="#64748B" strokeWidth="1" />
        <text
          x="723"
          y="165"
          textAnchor="middle"
          fontSize="10"
          fontWeight="800"
          fill="#FFFFFF"
          fontFamily="JetBrains Mono, monospace"
        >
          HC-SR04
        </text>
        <text
          x="723"
          y="177"
          textAnchor="middle"
          fontSize="7.5"
          fill="#BAE6FD"
          fontFamily="JetBrains Mono, monospace"
        >
          40kHz SONAR
        </text>
      </g>

      {/* 4-Pin Header aligned to PIN_COORDS */}
      {[
        { coord: PIN_COORDS.hcsr_vcc, label: 'VCC', color: '#EF4444' },
        { coord: PIN_COORDS.hcsr_trig, label: 'TRIG', color: '#0284C7' },
        { coord: PIN_COORDS.hcsr_echo, label: 'ECHO', color: '#0D9488' },
        { coord: PIN_COORDS.hcsr_gnd, label: 'GND', color: '#334155' },
      ].map((p) => (
        <g key={p.label}>
          <circle cx={p.coord.x} cy={p.coord.y} r="5.5" fill={p.color} stroke="#FFFFFF" strokeWidth="1.5" />
          <text
            x={p.coord.x}
            y={207}
            textAnchor="middle"
            fontSize="7.5"
            fontWeight="700"
            fill="#334155"
            fontFamily="JetBrains Mono, monospace"
          >
            {p.label}
          </text>
        </g>
      ))}
    </g>
  )
}
