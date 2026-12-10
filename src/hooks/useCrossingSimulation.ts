import { useCallback, useEffect, useRef, useState } from 'react'
import type { BuzzerMode, CrossingState, SimulationSnapshot } from '../types/system'

const WARNING_DIST_CM = 50
const CLOSED_DIST_CM = 25
const CLEAR_DIST_CM = 55
const RESET_SAFETY_DELAY_MS = 2000
const MANUAL_WARNING_MS = 2000
const MANUAL_CLOSED_MS = 3000

// Exact firmware servo step timing: 18 ms/deg lowering (1.62s), 26 ms/deg raising (2.34s)
const SERVO_LOWER_DEG_PER_SEC = 1000 / 18 // 55.56 deg/s -> 90° in 1.62s
const SERVO_RAISE_DEG_PER_SEC = 1000 / 26 // 38.46 deg/s -> 90° in 2.34s

/**
 * Non-blocking millis()-faithful crossing state machine simulation hook.
 * 100% aligned with crossing_fsm_millis.ino:
 * - enterState() resets blink phase so LEDs illuminate immediately on entry (blinkOn = true)
 * - Fail-Safe second-train preemption: RESET + dist <= 50 cm immediately aborts rise -> CLOSED
 * - Real-train priority override: dist <= 25 cm clears manualTest and forces CLOSED until dist > 55 cm
 * - Servo kinematics aligned to 18 ms/deg lowering (~1.62s) and 26 ms/deg raising (~2.34s)
 */
export function useCrossingSimulation() {
  const [state, setState] = useState<CrossingState>(0)
  const [gateAngle, setGateAngle] = useState<number>(90)
  const [distanceCm, setDistanceCm] = useState<number>(74)
  const [buttonPressed, setButtonPressed] = useState<boolean>(false)
  const [autoDemo, setAutoDemo] = useState<boolean>(false)
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false)
  const [simMillis, setSimMillis] = useState<number>(0)
  const [resetHoldRemainingSec, setResetHoldRemainingSec] = useState<number>(0)
  const [blinkTickYellow, setBlinkTickYellow] = useState<boolean>(false)
  const [blinkTickRed, setBlinkTickRed] = useState<boolean>(false)
  const [buzzerPulseOn, setBuzzerPulseOn] = useState<boolean>(false)
  const [stateReason, setStateReason] = useState<string>('軌道淨空，平交道開放通行')

  const stateRef = useRef<CrossingState>(0)
  const angleRef = useRef<number>(90)
  const distRef = useRef<number>(74)
  const autoDemoRef = useRef<boolean>(false)
  const autoPhaseTimerRef = useRef<number>(0)
  const resetEnterTimeRef = useRef<number>(0)
  const blinkBaseTimeRef = useRef<number>(0)
  const lastFrameRef = useRef<number>(performance.now())
  const simMillisRef = useRef<number>(0)
  const manualTestActiveRef = useRef<boolean>(false)
  const manualTestStageTimeRef = useRef<number>(0)

  const audioCtxRef = useRef<AudioContext | null>(null)
  const oscRef = useRef<OscillatorNode | null>(null)
  const gainRef = useRef<GainNode | null>(null)

  /** Equivalent to firmware enterState(next, now): resets blink phase so entry LED is immediately ON */
  const syncState = useCallback((next: CrossingState, reason: string) => {
    const now = simMillisRef.current
    stateRef.current = next
    blinkBaseTimeRef.current = now
    setState(next)
    setStateReason(reason)
    if (next === 3) {
      resetEnterTimeRef.current = now
      setResetHoldRemainingSec(RESET_SAFETY_DELAY_MS / 1000)
    } else {
      setResetHoldRemainingSec(0)
    }
  }, [])

  /** Direct state selection from the 4 manual state buttons */
  const selectState = useCallback(
    (target: CrossingState) => {
      autoDemoRef.current = false
      setAutoDemo(false)
      manualTestActiveRef.current = false

      if (target === 0) {
        distRef.current = 74
        setDistanceCm(74)
        syncState(0, '手動切換：平時通行（綠燈亮、柵欄升至 90°）')
      } else if (target === 1) {
        distRef.current = 40
        setDistanceCm(40)
        syncState(1, '手動切換：列車接近預警（黃燈 450 ms 閃爍、間歇警示音）')
      } else if (target === 2) {
        distRef.current = 14
        setDistanceCm(14)
        syncState(2, '手動切換：柵欄放下封閉（紅燈快閃、18 ms/° 約 1.62 秒降至 0°、連續警報）')
      } else {
        if (angleRef.current > 40) {
          angleRef.current = 0
          setGateAngle(0)
        }
        distRef.current = 66
        setDistanceCm(66)
        syncState(3, '手動切換：列車通過復歸（SAFE CHECK 2.0s 後以 26 ms/° 約 2.34 秒升回 90°）')
      }
    },
    [syncState],
  )

  /** Ultrasonic slider movement (5 cm ~ 80 cm) with Fail-Safe preemption & real-train priority override */
  const setSensorDistance = useCallback(
    (cm: number) => {
      const clamped = Math.max(5, Math.min(80, Math.round(cm)))
      autoDemoRef.current = false
      setAutoDemo(false)
      distRef.current = clamped
      setDistanceCm(clamped)

      const cur = stateRef.current

      // 1. Fail-Safe Second-Train Preemption during State 3 (RESET)
      if (cur === 3 && clamped <= WARNING_DIST_CM) {
        manualTestActiveRef.current = false
        syncState(
          2,
          `Fail-Safe 二次列車搶佔：復歸期間偵測 ${clamped} cm（≤ 50 cm），立即中止升起並強制切回封閉`,
        )
        return
      }

      // 2. Real-Train Priority Override during active manual test or normal operation (dist <= 25 cm)
      if (clamped <= CLOSED_DIST_CM) {
        const wasManual = manualTestActiveRef.current
        manualTestActiveRef.current = false
        if (cur !== 2 || wasManual) {
          syncState(
            2,
            wasManual
              ? `實車優先覆寫：手動測試中偵測列車 ${clamped} cm（≤ 25 cm），解除手動旗標並強制封閉至 > 55 cm`
              : `HC-SR04 偵測 ${clamped} cm（≤ 25 cm）：立即以 18 ms/° 放下柵欄（約 1.62 秒）並紅燈封閉`,
          )
        }
        return
      }

      // 3. Warning zone (26 ~ 50 cm)
      if (clamped <= WARNING_DIST_CM) {
        if (cur === 0) {
          manualTestActiveRef.current = false
          syncState(1, `HC-SR04 偵測 ${clamped} cm（≤ 50 cm）：進入列車接近預警`)
        }
        return
      }

      // 4. Clear zone (> 55 cm hysteresis threshold)
      if (clamped > CLEAR_DIST_CM && !manualTestActiveRef.current) {
        if (cur === 2) {
          syncState(
            3,
            `HC-SR04 偵測 ${clamped} cm（> 55 cm）：列車駛離，進入 SAFE CHECK 2.0s 安全確認復歸`,
          )
        } else if (cur === 1) {
          syncState(0, `HC-SR04 偵測 ${clamped} cm（> 55 cm）：解除預警，恢復綠燈通行`)
        }
      }
    },
    [syncState],
  )

  /** Trigger manual INPUT_PULLUP button (D5 falling edge + 50 ms debounce equivalent) */
  const triggerManualButton = useCallback(() => {
    autoDemoRef.current = false
    setAutoDemo(false)
    setButtonPressed(true)

    window.setTimeout(() => {
      setButtonPressed(false)
    }, 420)

    const cur = stateRef.current
    if (cur === 0) {
      manualTestActiveRef.current = true
      manualTestStageTimeRef.current = simMillisRef.current
      syncState(
        1,
        'D5 下降緣觸發（INPUT_PULLUP → LOW）：啟動手動測試（預警 2s → 封閉 3s → 復歸，實車優先）',
      )
    } else if (cur === 1 && !manualTestActiveRef.current) {
      manualTestActiveRef.current = true
      manualTestStageTimeRef.current = simMillisRef.current
      syncState(2, 'D5 按鈕觸發（LOW）：手動進入柵欄封閉測試（3s 後確認軌道淨空復歸）')
    } else if (cur === 2 && distRef.current > CLEAR_DIST_CM) {
      manualTestActiveRef.current = false
      syncState(3, 'D5 按鈕解除封閉（軌道 > 55 cm 淨空）：進入安全確認復歸')
    } else if (cur === 2 && distRef.current <= CLEAR_DIST_CM) {
      setStateReason(
        `Fail-Safe 鎖定：偵測列車仍在 ${distRef.current} cm（≤ 55 cm），拒絕手動解除封閉`,
      )
    } else if (cur === 3) {
      manualTestActiveRef.current = false
      syncState(2, 'D5 按鈕於復歸期間按下（LOW）：立即中止升起並切回封閉狀態')
    }
  }, [syncState])

  /** Toggle automated full-cycle demo (0 → 1 → 2 → 3 → 0) */
  const toggleAutoDemo = useCallback(() => {
    setAutoDemo((prev) => {
      const next = !prev
      autoDemoRef.current = next
      manualTestActiveRef.current = false
      autoPhaseTimerRef.current = simMillisRef.current

      if (next) {
        angleRef.current = 90
        setGateAngle(90)
        distRef.current = 76
        setDistanceCm(76)
        syncState(0, '自動演示啟動：模擬列車從遠方接近、封閉至安全復歸完整周期')
      } else {
        setStateReason('已暫停自動演示，可手動點擊狀態或拖曳距離滑桿測試')
      }
      return next
    })
  }, [syncState])

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev)
  }, [])

  // Main non-blocking animation loop
  useEffect(() => {
    let rafId = 0
    lastFrameRef.current = performance.now()

    const tick = (nowPerf: number) => {
      const dtMs = Math.min(80, Math.max(0, nowPerf - lastFrameRef.current))
      lastFrameRef.current = nowPerf
      simMillisRef.current += dtMs
      const simNow = simMillisRef.current

      const curState = stateRef.current
      const elapsedSinceEnter = Math.max(0, simNow - blinkBaseTimeRef.current)

      // 1. LED & Buzzer millis() blink clocks (starts ON at elapsed=0 matching blinkOn = true)
      const yellowOn = curState === 1 ? Math.floor(elapsedSinceEnter / 450) % 2 === 0 : false
      const redOn =
        curState === 2
          ? Math.floor(elapsedSinceEnter / 240) % 2 === 0
          : curState === 3
            ? Math.floor(elapsedSinceEnter / 500) % 2 === 0
            : false
      const buzzPulse =
        curState === 2
          ? true
          : curState === 1
            ? Math.floor(elapsedSinceEnter / 450) % 2 === 0
            : false

      // 2. Smooth SG90 Servo motor kinematics (18 ms/deg lowering = 1.62s, 26 ms/deg raising = 2.34s)
      let currentAngle = angleRef.current
      if (curState === 0 || curState === 1) {
        if (currentAngle < 90) {
          currentAngle = Math.min(90, currentAngle + (dtMs / 1000) * SERVO_RAISE_DEG_PER_SEC)
        }
      } else if (curState === 2) {
        if (currentAngle > 0) {
          currentAngle = Math.max(0, currentAngle - (dtMs / 1000) * SERVO_LOWER_DEG_PER_SEC)
        }
      } else if (curState === 3) {
        const elapsedReset = simNow - resetEnterTimeRef.current
        const remSec = Math.max(0, (RESET_SAFETY_DELAY_MS - elapsedReset) / 1000)
        setResetHoldRemainingSec(Number(remSec.toFixed(1)))

        if (elapsedReset >= RESET_SAFETY_DELAY_MS) {
          if (currentAngle < 90) {
            currentAngle = Math.min(90, currentAngle + (dtMs / 1000) * SERVO_RAISE_DEG_PER_SEC)
          } else {
            if (autoDemoRef.current) {
              autoPhaseTimerRef.current = simNow
            }
            manualTestActiveRef.current = false
            syncState(0, '安全復歸完成（2.34 秒升回 90°）：自動切換回狀態 0 綠燈通行')
          }
        }
      }

      if (Math.abs(currentAngle - angleRef.current) > 0.01) {
        angleRef.current = currentAngle
        setGateAngle(Number(currentAngle.toFixed(1)))
      }

      // 3. Manual button guided test sequence (2s warning -> 3s closed -> reset ONLY if dist > 55 cm)
      if (manualTestActiveRef.current) {
        const stageElapsed = simNow - manualTestStageTimeRef.current
        if (curState === 1 && stageElapsed >= MANUAL_WARNING_MS) {
          manualTestStageTimeRef.current = simNow
          syncState(2, '手動測試程序：預警 2 秒完成 → 18 ms/° 放下柵欄封閉（維持 3 秒）')
        } else if (curState === 2 && stageElapsed >= MANUAL_CLOSED_MS) {
          if (distRef.current > CLEAR_DIST_CM) {
            manualTestActiveRef.current = false
            syncState(3, '手動測試程序：封閉 3 秒完成且軌道淨空（> 55 cm）→ 進入安全復歸')
          } else {
            // Real train still on track: drop manualTest flag and hold CLOSED until dist > 55 cm
            manualTestActiveRef.current = false
            setStateReason(
              `實車接管鎖定：手動 3 秒已滿但偵測距離 ${distRef.current} cm（≤ 55 cm），持續封閉至駛離`,
            )
          }
        }
      }

      // 4. Automated full-cycle demo choreography (0 -> 1 -> 2 -> 3 -> 0)
      if (autoDemoRef.current) {
        const phaseElapsed = simNow - autoPhaseTimerRef.current
        if (curState === 0) {
          const progress = Math.min(1, phaseElapsed / 2200)
          const nextDist = Math.round(78 - progress * 30)
          if (nextDist !== distRef.current) {
            distRef.current = nextDist
            setDistanceCm(nextDist)
          }
          if (phaseElapsed >= 2200) {
            autoPhaseTimerRef.current = simNow
            syncState(1, '自動演示：列車距離 ≤ 50 cm，進入狀態 1 預警')
          }
        } else if (curState === 1) {
          const progress = Math.min(1, phaseElapsed / 2600)
          const nextDist = Math.round(48 - progress * 26)
          if (nextDist !== distRef.current) {
            distRef.current = nextDist
            setDistanceCm(nextDist)
          }
          if (phaseElapsed >= 2600) {
            autoPhaseTimerRef.current = simNow
            syncState(2, '自動演示：列車進入危險區（≤ 25 cm），1.62 秒放下柵欄封閉')
          }
        } else if (curState === 2) {
          const nextDist =
            phaseElapsed < 2800
              ? Math.round(18 - Math.sin((phaseElapsed / 2800) * Math.PI) * 10)
              : Math.round(18 + ((phaseElapsed - 2800) / 1200) * 44)
          if (nextDist !== distRef.current) {
            distRef.current = nextDist
            setDistanceCm(nextDist)
          }
          if (phaseElapsed >= 4000) {
            autoPhaseTimerRef.current = simNow
            distRef.current = 66
            setDistanceCm(66)
            syncState(3, '自動演示：列車已通過（> 55 cm），進入 SAFE CHECK 2.0s 復歸')
          }
        } else if (curState === 3) {
          const nextDist = Math.min(78, Math.round(66 + (phaseElapsed / 4200) * 12))
          if (nextDist !== distRef.current) {
            distRef.current = nextDist
            setDistanceCm(nextDist)
          }
        }
      }

      setBlinkTickYellow(yellowOn)
      setBlinkTickRed(redOn)
      setBuzzerPulseOn(buzzPulse)
      setSimMillis(Math.floor(simNow))

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [syncState])

  // Optional Web Audio passive buzzer square-wave synthesis (880 Hz / 1200 Hz)
  useEffect(() => {
    if (!soundEnabled) {
      if (gainRef.current && audioCtxRef.current) {
        gainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.02)
      }
      return
    }

    const shouldBeep = (state === 1 && buzzerPulseOn) || state === 2
    try {
      if (!audioCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        if (!AudioCtx) return
        const ctx = new AudioCtx()
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'square'
        osc.frequency.value = 880
        gain.gain.value = 0
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start()
        audioCtxRef.current = ctx
        oscRef.current = osc
        gainRef.current = gain
      }
      if (audioCtxRef.current.state === 'suspended') {
        void audioCtxRef.current.resume()
      }
      if (oscRef.current && gainRef.current) {
        oscRef.current.frequency.setTargetAtTime(
          state === 2 ? 1200 : 880,
          audioCtxRef.current.currentTime,
          0.02,
        )
        gainRef.current.gain.setTargetAtTime(
          shouldBeep ? 0.045 : 0,
          audioCtxRef.current.currentTime,
          0.015,
        )
      }
    } catch {
      // Ignore autoplay restrictions silently
    }
  }, [soundEnabled, state, buzzerPulseOn])

  useEffect(() => {
    return () => {
      try {
        oscRef.current?.stop()
        void audioCtxRef.current?.close()
      } catch {
        // Ignore cleanup errors
      }
    }
  }, [])

  // Live LCD 2-line strings — 100% aligned with crossing_fsm_millis.ino
  const lcdLines: [string, string] =
    state === 0
      ? ['SAFE TO PASS', 'GATE OPEN']
      : state === 1
        ? ['TRAIN COMING', 'SLOW DOWN']
        : state === 2
          ? ['DANGER! STOP', 'GATE CLOSED']
          : resetHoldRemainingSec > 0
            ? ['SAFE CHECK 2.0s', 'WAIT FOR CLEAR']
            : ['TRAIN PASSED', 'GATE OPENING']

  const buzzerMode: BuzzerMode =
    state === 2 ? 'continuous' : state === 1 ? 'intermittent' : 'off'

  const snapshot: SimulationSnapshot = {
    state,
    gateAngle,
    targetAngle: state === 2 ? 0 : 90,
    leds: {
      green: state === 0,
      yellow: blinkTickYellow,
      red: blinkTickRed,
    },
    buzzerMode,
    buzzerPulseOn,
    lcdLines,
    distanceCm,
    buttonPressed,
    simMillis,
    resetHoldRemainingSec,
    autoDemo,
    soundEnabled,
    stateReason,
  }

  return {
    snapshot,
    selectState,
    setSensorDistance,
    triggerManualButton,
    toggleAutoDemo,
    toggleSound,
  }
}
