import React from 'react'
import { PIN_COORDS } from '../../data/hardwareData'
import type { CrossingState } from '../../types/system'

interface ServoGateSvgProps {
  dimmed: boolean
  gateAngle: number
  state: CrossingState
  showCallouts: boolean
}

export const ServoGateSvg: React.FC<ServoGateSvgProps> = ({
  dimmed,
  gateAngle,
  state,
  showCallouts,
}) => {
  // Pivot coordinates: (128, 196). Arm drawn pointing RIGHT (+X) at 0° (closed) and rotated -gateAngle to point UP at 90° (open)
  const pivotX = 128
  const pivotY = 196
  const roundedAngle = Math.round(gateAngle)
  const statusColor = state === 2 ? '#DC2626' : state === 3 ? '#1E3A8A' : '#16A34A'
  const statusLabel =
    state === 2
      ? '放下封閉'
      : state === 3
        ? '安全升起中'
        : state === 1
          ? '預警待命'
          : '升起通行'

  return (
    <g
      id="module-sg90"
      style={{
        opacity: dimmed ? 0.22 : 1,
        transition: 'opacity 220ms ease',
      }}
    >
      {/* 2.5D Module Card Container */}
      <rect x="38" y="42" width="334" height="270" rx="14" fill="rgba(30, 58, 138, 0.08)" />
      <rect
        x="34"
        y="36"
        width="334"
        height="270"
        rx="14"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="1.6"
      />

      {/* Module Header Strip */}
      <rect x="34" y="36" width="334" height="30" rx="14" fill="#EFF6FF" />
      <rect x="34" y="54" width="334" height="12" fill="#EFF6FF" />
      <line x1="34" y1="66" x2="368" y2="66" stroke="#DBEAFE" strokeWidth="1.2" />
      <circle cx="50" cy="51" r="4.5" fill="#F97316" />
      <text
        x="61"
        y="55"
        fontSize="11.5"
        fontWeight="700"
        fill="#1E3A8A"
        fontFamily="Noto Sans TC, sans-serif"
      >
        SG90 伺服馬達與平交道柵欄
      </text>
      <text
        x="356"
        y="55"
        textAnchor="end"
        fontSize="9.5"
        fontWeight="700"
        fill="#EA580C"
        fontFamily="JetBrains Mono, monospace"
      >
        D9 PWM
      </text>

      {/* Protractor Guide Arc (0° Horizontal to 90° Vertical) */}
      <path
        d={`M ${pivotX} ${pivotY - 106} A 106 106 0 0 1 ${pivotX + 106} ${pivotY}`}
        fill="none"
        stroke="#CBD5E1"
        strokeWidth="1.4"
        strokeDasharray="4 4"
      />
      <line
        x1={pivotX}
        y1={pivotY}
        x2={pivotX}
        y2={pivotY - 114}
        stroke="#16A34A"
        strokeWidth="1"
        strokeDasharray="3 3"
        opacity="0.5"
      />
      <line
        x1={pivotX}
        y1={pivotY}
        x2={pivotX + 122}
        y2={pivotY}
        stroke="#DC2626"
        strokeWidth="1"
        strokeDasharray="3 3"
        opacity="0.5"
      />

      {/* Protractor Labels (Generous clearance from arm tip at both 90° and 0°) */}
      <text
        x={pivotX + 10}
        y={pivotY - 108}
        fontSize="9"
        fontWeight="700"
        fill="#16A34A"
        fontFamily="JetBrains Mono, monospace"
      >
        90° 開啟
      </text>
      <text
        x={pivotX + 132}
        y={pivotY + 4}
        textAnchor="start"
        fontSize="9"
        fontWeight="700"
        fill="#DC2626"
        fontFamily="JetBrains Mono, monospace"
      >
        0° 封閉
      </text>

      {/* Live Angle Telemetry Card inside Top-Right of Servo Module */}
      <g transform="translate(262, 82)">
        <rect
          x="0"
          y="0"
          width="94"
          height="56"
          rx="9"
          fill="#F8FAFC"
          stroke={statusColor}
          strokeWidth="1.4"
          strokeDasharray="4 2.5"
        />
        <text
          x="47"
          y="18"
          textAnchor="middle"
          fontSize="9"
          fontWeight="700"
          fill="#64748B"
          fontFamily="Noto Sans TC, sans-serif"
        >
          柵欄即時角度
        </text>
        <text
          x="47"
          y="38"
          textAnchor="middle"
          fontSize="18"
          fontWeight="800"
          fill={statusColor}
          fontFamily="JetBrains Mono, monospace"
        >
          {roundedAngle}°
        </text>
        <text
          x="47"
          y="50"
          textAnchor="middle"
          fontSize="8.5"
          fontWeight="700"
          fill={statusColor}
          fontFamily="Noto Sans TC, sans-serif"
        >
          {statusLabel}
        </text>
      </g>

      {/* 2.5D SG90 Translucent Blue Servo Motor Housing */}
      <g>
        {/* Mounting Ears */}
        <rect x="64" y="198" width="118" height="10" rx="3" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="1.2" />
        <circle cx="72" cy="203" r="2.2" fill="#F8FAFC" />
        <circle cx="174" cy="203" r="2.2" fill="#F8FAFC" />

        {/* 3D Extruded Bottom Shadow */}
        <rect x="82" y="186" width="84" height="64" rx="6" fill="#1E3A8A" />
        {/* Main SG90 Body */}
        <rect
          x="80"
          y="182"
          width="84"
          height="64"
          rx="6"
          fill="url(#sg90BlueGrad)"
          stroke="#1E40AF"
          strokeWidth="1.5"
        />
        {/* Internal Gear Window Hint */}
        <rect x="88" y="191" width="68" height="17" rx="3" fill="rgba(255,255,255,0.18)" />
        {/* SG90 Label Sticker */}
        <rect x="86" y="215" width="72" height="24" rx="3" fill="#FFFFFF" opacity="0.92" />
        <text
          x="122"
          y="226"
          textAnchor="middle"
          fontSize="8.5"
          fontWeight="800"
          fill="#1E3A8A"
          fontFamily="JetBrains Mono, monospace"
        >
          TowerPro SG90
        </text>
        <text
          x="122"
          y="236"
          textAnchor="middle"
          fontSize="7"
          fontWeight="600"
          fill="#475569"
          fontFamily="JetBrains Mono, monospace"
        >
          Micro Servo 9g
        </text>

        {/* Pigtail wire exit block — widened for crisp, non-overlapping labels */}
        <rect x="132" y="265" width="140" height="20" rx="5.5" fill="#1E293B" />
      </g>

      {/* Rotating Red & White Striped Railway Crossing Barrier Arm */}
      <g transform={`rotate(${-gateAngle} ${pivotX} ${pivotY})`}>
        {/* Subtle Arm Drop Shadow */}
        <rect
          x={pivotX - 24}
          y={pivotY - 5}
          width="140"
          height="14"
          rx="6"
          fill="rgba(15, 23, 42, 0.14)"
        />
        {/* Counterweight Tail */}
        <rect
          x={pivotX - 26}
          y={pivotY - 9}
          width="24"
          height="18"
          rx="4"
          fill="#334155"
          stroke="#0F172A"
          strokeWidth="1.2"
        />
        {/* Main Barrier Beam (White Base + Red Warning Stripes) */}
        <g clipPath="url(#gateBeamClip)">
          <rect
            x={pivotX}
            y={pivotY - 7}
            width="114"
            height="14"
            rx="5"
            fill="#FFFFFF"
          />
          {/* Alternating Red Warning Stripes */}
          {[14, 40, 66, 92].map((offset) => (
            <polygon
              key={offset}
              points={`${pivotX + offset},${pivotY - 8} ${pivotX + offset + 14},${pivotY - 8} ${pivotX + offset + 8},${pivotY + 8} ${pivotX + offset - 6},${pivotY + 8}`}
              fill="#DC2626"
            />
          ))}
        </g>
        {/* Crisp Beam Outline */}
        <rect
          x={pivotX}
          y={pivotY - 7}
          width="114"
          height="14"
          rx="5"
          fill="none"
          stroke="#991B1B"
          strokeWidth="1.4"
        />
        {/* Center Warning Reflector Lamp on Arm */}
        <circle
          cx={pivotX + 58}
          cy={pivotY}
          r="3.8"
          fill={state === 2 ? '#EF4444' : '#FCA5A5'}
          stroke="#7F1D1D"
          strokeWidth="1"
        />
      </g>

      {/* Servo Horn Hub & Center Screw (drawn above rotating arm) */}
      <circle cx={pivotX} cy={pivotY} r="13" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth="2" />
      <circle cx={pivotX} cy={pivotY} r="5" fill="#475569" />
      <line x1={pivotX - 3} y1={pivotY} x2={pivotX + 3} y2={pivotY} stroke="#CBD5E1" strokeWidth="1.2" />

      {/* 3-Pin Connector Sockets aligned to PIN_COORDS — labels cleanly ABOVE pins inside card */}
      {[
        { coord: PIN_COORDS.sg90_sig, color: '#F97316', label: '橘 SIG' },
        { coord: PIN_COORDS.sg90_vcc, color: '#EF4444', label: '紅 5V' },
        { coord: PIN_COORDS.sg90_gnd, color: '#78350F', label: '棕 GND' },
      ].map((p) => (
        <g key={p.label}>
          <text
            x={p.coord.x}
            y={260}
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="800"
            fill={p.color === '#78350F' ? '#334155' : p.color}
            fontFamily="Noto Sans TC, sans-serif"
          >
            {p.label}
          </text>
          <circle cx={p.coord.x} cy={p.coord.y} r="5.5" fill={p.color} stroke="#FFFFFF" strokeWidth="1.6" />
        </g>
      ))}

      {/* Dashed Callout Box: External 5V + Common GND Engineering Notice */}
      {showCallouts && (
        <g transform="translate(34, 330)">
          <rect
            x="0"
            y="0"
            width="334"
            height="58"
            rx="10"
            fill="#FFFBEB"
            stroke="#D97706"
            strokeWidth="1.5"
            strokeDasharray="5 3.5"
          />
          <circle cx="19" cy="20" r="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />
          <text
            x="19"
            y="24"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill="#B45309"
          >
            !
          </text>
          <text
            x="33"
            y="23"
            fontSize="10.5"
            fontWeight="800"
            fill="#92400E"
            fontFamily="Noto Sans TC, sans-serif"
          >
            工程供電提醒（SG90 紅線 5V / 棕線 GND）
          </text>
          <text
            x="14"
            y="43"
            fontSize="9.5"
            fontWeight="500"
            fill="#78350F"
            fontFamily="Noto Sans TC, sans-serif"
          >
            若與 1602 LCD 同時滿載，建議外接 5V 電源並與 Uno 共地防重啟
          </text>
        </g>
      )}
    </g>
  )
}
