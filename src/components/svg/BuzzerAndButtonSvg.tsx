import React from 'react'
import { PIN_COORDS } from '../../data/hardwareData'
import type { BuzzerMode } from '../../types/system'

interface BuzzerAndButtonSvgProps {
  buzzerDimmed: boolean
  buttonDimmed: boolean
  buzzerMode: BuzzerMode
  buzzerPulseOn: boolean
  buttonPressed: boolean
  onTriggerButton: () => void
}

export const BuzzerAndButtonSvg: React.FC<BuzzerAndButtonSvgProps> = ({
  buzzerDimmed,
  buttonDimmed,
  buzzerMode,
  buzzerPulseOn,
  buttonPressed,
  onTriggerButton,
}) => {
  const isRinging =
    buzzerMode === 'continuous' || (buzzerMode === 'intermittent' && buzzerPulseOn)
  const waveColor = buzzerMode === 'continuous' ? '#DC2626' : '#D97706'
  const statusText =
    buzzerMode === 'continuous'
      ? '連續警示中'
      : buzzerMode === 'intermittent'
        ? '間歇警示中'
        : '靜音待命'

  return (
    <>
      {/* ==================== BUZZER MODULE (Top-Center-Left) ==================== */}
      <g
        id="module-buzzer"
        style={{
          opacity: buzzerDimmed ? 0.22 : 1,
          transition: 'opacity 220ms ease',
        }}
      >
        <rect x="402" y="42" width="158" height="190" rx="14" fill="rgba(30, 58, 138, 0.08)" />
        <rect
          x="398"
          y="36"
          width="158"
          height="190"
          rx="14"
          fill="#FFFFFF"
          stroke={isRinging ? waveColor : '#CBD5E1'}
          strokeWidth={isRinging ? 2 : 1.6}
        />

        {/* Header */}
        <rect x="398" y="36" width="158" height="30" rx="14" fill="#FDF2F8" />
        <rect x="398" y="54" width="158" height="12" fill="#FDF2F8" />
        <line x1="398" y1="66" x2="556" y2="66" stroke="#FCE7F3" strokeWidth="1.2" />
        <circle cx="413" cy="51" r="4.5" fill="#DB2777" />
        <text
          x="423"
          y="55"
          fontSize="11"
          fontWeight="700"
          fill="#1E3A8A"
          fontFamily="Noto Sans TC, sans-serif"
        >
          蜂鳴器模組
        </text>
        <text
          x="546"
          y="55"
          textAnchor="end"
          fontSize="9.5"
          fontWeight="700"
          fill="#BE185D"
          fontFamily="JetBrains Mono, monospace"
        >
          D8
        </text>

        {/* Animated Sound Wave Rings when ringing (staggered base radii so static 2x PNG export also displays crisp concentric waves) */}
        {isRinging && (
          <g>
            <circle
              cx="477"
              cy="126"
              r="39"
              fill="none"
              stroke={waveColor}
              strokeWidth="2.4"
              strokeOpacity="0.85"
              className="buzzer-wave-1"
            />
            <circle
              cx="477"
              cy="126"
              r="46"
              fill="none"
              stroke={waveColor}
              strokeWidth="2"
              strokeOpacity="0.58"
              strokeDasharray="6 4"
              className="buzzer-wave-2"
            />
            {buzzerMode === 'continuous' && (
              <circle
                cx="477"
                cy="126"
                r="53"
                fill="none"
                stroke={waveColor}
                strokeWidth="1.6"
                strokeOpacity="0.36"
                strokeDasharray="4 4"
                className="buzzer-wave-3"
              />
            )}
          </g>
        )}

        {/* 2.5D Piezo Buzzer Cylinder */}
        <circle cx="477" cy="131" r="32" fill="#0F172A" />
        <circle
          cx="477"
          cy="126"
          r="32"
          fill="url(#buzzerBodyGrad)"
          stroke={isRinging ? waveColor : '#334155'}
          strokeWidth="2"
        />
        {/* Inner Acoustic Aperture */}
        <circle cx="477" cy="126" r="11" fill="#020617" stroke="#475569" strokeWidth="1.5" />
        <circle cx="477" cy="126" r="5" fill={isRinging ? waveColor : '#64748B'} />
        {/* Polarity (+) indicator */}
        <text
          x="497"
          y="112"
          fontSize="11"
          fontWeight="800"
          fill="#F472B6"
          fontFamily="JetBrains Mono, monospace"
        >
          +
        </text>

        {/* Live Acoustic Badge */}
        <rect
          x="427"
          y="168"
          width="100"
          height="22"
          rx="11"
          fill={
            buzzerMode === 'continuous'
              ? '#FEE2E2'
              : buzzerMode === 'intermittent'
                ? '#FEF3C7'
                : '#F1F5F9'
          }
          stroke={
            buzzerMode === 'continuous'
              ? '#DC2626'
              : buzzerMode === 'intermittent'
                ? '#D97706'
                : '#CBD5E1'
          }
          strokeWidth="1.1"
        />
        <text
          x="477"
          y="183"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="700"
          fill={
            buzzerMode === 'continuous'
              ? '#B91C1C'
              : buzzerMode === 'intermittent'
                ? '#B45309'
                : '#64748B'
          }
          fontFamily="Noto Sans TC, sans-serif"
        >
          {statusText}
        </text>

        {/* Pin Pads aligned to PIN_COORDS */}
        <g>
          <circle cx={PIN_COORDS.buzzer_gnd.x} cy={PIN_COORDS.buzzer_gnd.y} r="5.5" fill="#334155" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x={PIN_COORDS.buzzer_gnd.x} y={206} textAnchor="middle" fontSize="8" fontWeight="700" fill="#475569" fontFamily="JetBrains Mono, monospace">
            GND
          </text>
          <circle cx={PIN_COORDS.buzzer_sig.x} cy={PIN_COORDS.buzzer_sig.y} r="5.5" fill="#DB2777" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x={PIN_COORDS.buzzer_sig.x} y={206} textAnchor="middle" fontSize="8" fontWeight="700" fill="#BE185D" fontFamily="JetBrains Mono, monospace">
            SIG
          </text>
        </g>
      </g>

      {/* ==================== MANUAL TEST BUTTON (Top-Right) ==================== */}
      <g
        id="module-button"
        style={{
          opacity: buttonDimmed ? 0.22 : 1,
          transition: 'opacity 220ms ease',
        }}
      >
        <rect x="896" y="42" width="314" height="190" rx="14" fill="rgba(30, 58, 138, 0.08)" />
        <rect
          x="892"
          y="36"
          width="314"
          height="190"
          rx="14"
          fill="#FFFFFF"
          stroke={buttonPressed ? '#7C3AED' : '#CBD5E1'}
          strokeWidth={buttonPressed ? 2.2 : 1.6}
        />

        {/* Header */}
        <rect x="892" y="36" width="314" height="30" rx="14" fill="#F5F3FF" />
        <rect x="892" y="54" width="314" height="12" fill="#F5F3FF" />
        <line x1="892" y1="66" x2="1206" y2="66" stroke="#EDE9FE" strokeWidth="1.2" />
        <circle cx="908" cy="51" r="4.5" fill="#7C3AED" />
        <text
          x="919"
          y="55"
          fontSize="11.5"
          fontWeight="700"
          fill="#1E3A8A"
          fontFamily="Noto Sans TC, sans-serif"
        >
          手動測試按鈕（INPUT_PULLUP）
        </text>
        <text
          x="1194"
          y="55"
          textAnchor="end"
          fontSize="9.5"
          fontWeight="700"
          fill="#6D28D9"
          fontFamily="JetBrains Mono, monospace"
        >
          D5
        </text>

        {/* Clickable 2.5D Tactile Push Button Assembly */}
        <g
          onClick={onTriggerButton}
          style={{ cursor: 'pointer' }}
          role="button"
          aria-label="點擊畫布上的手動測試按鈕"
        >
          {/* Mini PCB Base */}
          <rect x="916" y="88" width="102" height="92" rx="10" fill="#1E293B" />
          <rect x="916" y="83" width="102" height="92" rx="10" fill="#334155" stroke="#0F172A" strokeWidth="1.4" />
          {/* 4 metallic switch corner pins */}
          {[
            [930, 96],
            [1004, 96],
            [930, 162],
            [1004, 162],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="4" fill="#CBD5E1" stroke="#64748B" strokeWidth="1" />
          ))}
          {/* Switch Housing */}
          <rect x="937" y="99" width="60" height="60" rx="8" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
          {/* 3D Tactile Button Cap (depresses when buttonPressed is true) */}
          <circle cx="967" cy="133" r="21" fill="#4C1D95" />
          <circle
            cx="967"
            cy={buttonPressed ? 131 : 126}
            r="20"
            fill={buttonPressed ? '#DC2626' : '#7C3AED'}
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <text
            x="967"
            y={buttonPressed ? 135 : 130}
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="800"
            fill="#FFFFFF"
            fontFamily="Noto Sans TC, sans-serif"
          >
            {buttonPressed ? 'LOW' : '按此測試'}
          </text>
        </g>

        {/* Right Info Box inside Button Card: INPUT_PULLUP Logic Indicator */}
        <g transform="translate(1034, 83)">
          <rect
            x="0"
            y="0"
            width="156"
            height="108"
            rx="10"
            fill="#FAF5FF"
            stroke="#C4B5FD"
            strokeWidth="1.3"
            strokeDasharray="4 3"
          />
          <text
            x="12"
            y="20"
            fontSize="9.5"
            fontWeight="800"
            fill="#5B21B6"
            fontFamily="JetBrains Mono, monospace"
          >
            INPUT_PULLUP 狀態
          </text>

          {/* Live Logic Level Pill */}
          <rect
            x="12"
            y="28"
            width="132"
            height="28"
            rx="7"
            fill={buttonPressed ? '#FEE2E2' : '#DCFCE7'}
            stroke={buttonPressed ? '#DC2626' : '#16A34A'}
            strokeWidth="1.3"
          />
          <text
            x="78"
            y="46"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fill={buttonPressed ? '#B91C1C' : '#15803D'}
            fontFamily="JetBrains Mono, monospace"
          >
            {buttonPressed ? 'LOW (0V 按下)' : 'HIGH (5V 未按)'}
          </text>

          <text
            x="12"
            y="74"
            fontSize="9"
            fill="#475569"
            fontFamily="Noto Sans TC, sans-serif"
          >
            • 啟用內部上拉免外接電阻
          </text>
          <text
            x="12"
            y="90"
            fontSize="9"
            fill="#475569"
            fontFamily="Noto Sans TC, sans-serif"
          >
            • 另一端直連 GND 接地
          </text>
          <text
            x="12"
            y="102"
            fontSize="8.5"
            fontWeight="700"
            fill="#7C3AED"
            fontFamily="Noto Sans TC, sans-serif"
          >
            點擊左側按鈕可直接觸發！
          </text>
        </g>

        {/* Pin Pads aligned to PIN_COORDS */}
        <g>
          <circle cx={PIN_COORDS.btn_sig.x} cy={PIN_COORDS.btn_sig.y} r="5.5" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x={PIN_COORDS.btn_sig.x} y={206} textAnchor="middle" fontSize="8" fontWeight="700" fill="#6D28D9" fontFamily="JetBrains Mono, monospace">
            SIG(D5)
          </text>
          <circle cx={PIN_COORDS.btn_gnd.x} cy={PIN_COORDS.btn_gnd.y} r="5.5" fill="#334155" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x={PIN_COORDS.btn_gnd.x} y={206} textAnchor="middle" fontSize="8" fontWeight="700" fill="#475569" fontFamily="JetBrains Mono, monospace">
            GND
          </text>
        </g>
      </g>
    </>
  )
}
