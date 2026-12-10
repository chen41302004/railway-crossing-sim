import { useCallback, useEffect, useRef, useState } from 'react'
import type { BuzzerMode, CrossingState, SimulationSnapshot } from '../types/system'

const WARNING_DIST_CM = 50
const CLOSED_DIST_CM = 25
const CLEAR_DIST_CM = 55
const RESET_SAFETY_DELAY_MS = 2000

/**
 * Non-blocking millis()-faithful crossing state machine simulation hook.
 * Uses requestAnimationFrame to replicate smooth SG90 servo stepping (90° ↔ 0°),
 * LED blink intervals, intermittent/continuous buzzer waves, LCD updates,
 * ultrasonic slider triggers, INPUT_PULLUP manual button triggers, and full auto-cycle demo.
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

  // Refs for smooth non-blocking RAF loop without stale closures
  const stateRef = useRef<CrossingState>(0)
  const angleRef = useRef<number>(90)
  const distRef = useRef<number>(74)
  const autoDemoRef = useRef<boolean>(false)
  const autoPhaseTimerRef = useRef<number>(0)
  const resetEnterTimeRef = useRef<number>(0)
  const lastFrameRef = useRef<number>(performance.now())
  const simMillisRef = useRef<number>(0)
  const manualOverrideRef = useRef<boolean>(false)
  const manualTestActiveRef = useRef<boolean>(false)
  const manualTestStageTimeRef = useRef<number>(0)

  // Optional Web Audio buzzer synth (only activates when user explicitly enables audio)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const oscRef = useRef<OscillatorNode | null>(null)
  const gainRef = useRef<GainNode | null>(null)

  const syncState = useCallback((next: CrossingState, reason: string) => {
    stateRef.current = next
    setState(next)
    setStateReason(reason)
    if (next === 3) {
      resetEnterTimeRef.current = simMillisRef.current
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
      manualOverrideRef.current = true

      if (target === 0) {
        distRef.current = 74
        setDistanceCm(74)
        syncState(0, '手動切換：平時通行（綠燈亮、柵欄升至 90°）')
      } else if (target === 1) {
        distRef.current = 40
        setDistanceCm(40)
        syncState(1, '手動切換：列車接近預警（黃燈閃爍、蜂鳴器間歇警示）')
      } else if (target === 2) {
        distRef.current = 14
        setDistanceCm(14)
        syncState(2, '手動切換：柵欄放下封閉（紅燈快閃、柵欄降至 0°、連續警報）')
      } else {
        // Ensure gate starts closed or lowered so user clearly observes the safety delay + slow rise to 90°
        if (angleRef.current > 40) {
          angleRef.current = 0
          setGateAngle(0)
        }
        distRef.current = 66
        setDistanceCm(66)
        syncState(3, '手動切換：列車通過復歸（確認安全延遲 2 秒後緩慢升回 90°）')
      }
    },
    [syncState],
  )

  /** Ultrasonic slider movement (5 cm ~ 80 cm) */
  const setSensorDistance = useCallback(
    (cm: number) => {
      const clamped = Math.max(5, Math.min(80, Math.round(cm)))
      autoDemoRef.current = false
      setAutoDemo(false)
      manualTestActiveRef.current = false
      manualOverrideRef.current = false
      distRef.current = clamped
      setDistanceCm(clamped)

      const cur = stateRef.current
      if (clamped <= CLOSED_DIST_CM) {
        if (cur !== 2) {
          syncState(2, `HC-SR04 偵測 ${clamped} cm（≤ 25 cm）：立即放下柵欄並紅燈封閉`)
        }
      } else if (clamped <= WARNING_DIST_CM) {
        if (cur === 0 || cur === 3) {
          syncState(1, `HC-SR04 偵測 ${clamped} cm（≤ 50 cm）：進入列車接近預警`)
        }
      } else if (clamped > CLEAR_DIST_CM) {
        if (cur === 2) {
          syncState(3, `HC-SR04 偵測 ${clamped} cm（> 55 cm）：列車駛離，進入安全確認復歸`)
        } else if (cur === 1) {
          syncState(0, `HC-SR04 偵測 ${clamped} cm（> 55 cm）：解除預警，恢復綠燈通行`)
        }
      }
    },
    [syncState],
  )

  /** Trigger manual INPUT_PULLUP button (D5 -> LOW) */
  const triggerManualButton = useCallback(() => {
    autoDemoRef.current = false
    setAutoDemo(false)
    manualOverrideRef.current = true
    setButtonPressed(true)

    // Brief tactile press pulse (420 ms LOW)
    window.setTimeout(() => {
      setButtonPressed(false)
    }, 420)

    const cur = stateRef.current
    if (cur === 0) {
      manualTestActiveRef.current = true
      manualTestStageTimeRef.current = simMillisRef.current
      syncState(1, 'D5 按鈕觸發（INPUT_PULLUP → LOW）：啟動手動平交道測試程序（預警 → 封閉 → 復歸）')
    } else if (cur === 1) {
      manualTestActiveRef.current = true
      manualTestStageTimeRef.current = simMillisRef.current
      syncState(2, 'D5 按鈕再次按下（LOW）：強制執行柵欄放下封閉測試')
    } else if (cur === 2) {
      manualTestActiveRef.current = false
      distRef.current = 72
      setDistanceCm(72)
      syncState(3, 'D5 按鈕解除封閉（LOW）：啟動列車通過復歸程序')
    } else {
      manualTestActiveRef.current = false
      syncState(0, 'D5 按鈕復位（LOW）：回到平時通行狀態')
    }
  }, [syncState])

  /** Toggle automated full-cycle demo (0 → 1 → 2 → 3 → 0) */
  const toggleAutoDemo = useCallback(() => {
    setAutoDemo((prev) => {
      const next = !prev
      autoDemoRef.current = next
      manualTestActiveRef.current = false
      manualOverrideRef.current = false
      autoPhaseTimerRef.current = simMillisRef.current

      if (next) {
        angleRef.current = 90
        setGateAngle(90)
        distRef.current = 76
        setDistanceCm(76)
        syncState(0, '自動演示啟動：即將模擬列車從遠方接近、封閉至安全復歸完整周期')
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

      // 1. LED & Buzzer millis() blink clocks
      const yellowOn = curState === 1 ? Math.floor(simNow / 450) % 2 === 0 : false
      const redOn =
        curState === 2
          ? Math.floor(simNow / 240) % 2 === 0
          : curState === 3
            ? Math.floor(simNow / 500) % 2 === 0
            : false
      const buzzPulse =
        curState === 2
          ? true
          : curState === 1
            ? Math.floor(simNow / 450) % 2 === 0
            : false

      // 2. Smooth SG90 Servo motor kinematics (non-blocking angular velocity)
      let currentAngle = angleRef.current
      if (curState === 0 || curState === 1) {
        // Maintain or return to 90° (open)
        if (currentAngle < 90) {
          currentAngle = Math.min(90, currentAngle + (dtMs / 1000) * 65)
        }
      } else if (curState === 2) {
        // Lower smoothly to 0° (approx 1.3s full sweep)
        if (currentAngle > 0) {
          currentAngle = Math.max(0, currentAngle - (dtMs / 1000) * 72)
        }
      } else if (curState === 3) {
        // Safety hold delay before slowly raising back to 90°
        const elapsedReset = simNow - resetEnterTimeRef.current
        const remSec = Math.max(0, (RESET_SAFETY_DELAY_MS - elapsedReset) / 1000)
        setResetHoldRemainingSec(Number(remSec.toFixed(1)))

        if (elapsedReset >= RESET_SAFETY_DELAY_MS) {
          if (currentAngle < 90) {
            currentAngle = Math.min(90, currentAngle + (dtMs / 1000) * 42) // Slow safe rise (~2.1s)
          } else {
            // Reached 90° → automatically transition back to State 0!
            if (autoDemoRef.current) {
              autoPhaseTimerRef.current = simNow
            }
            manualTestActiveRef.current = false
            syncState(0, '安全復歸完成：柵欄已升回 90°，恢復綠燈通行')
          }
        }
      }

      if (Math.abs(currentAngle - angleRef.current) > 0.01) {
        angleRef.current = currentAngle
        setGateAngle(Number(currentAngle.toFixed(1)))
      }

      // 3. Manual button guided test sequence (if initiated by pressing D5 in State 0)
      if (manualTestActiveRef.current) {
        const stageElapsed = simNow - manualTestStageTimeRef.current
        if (curState === 1 && stageElapsed >= 2400) {
          manualTestStageTimeRef.current = simNow
          syncState(2, '手動測試程序：預警完成 → 放下柵欄並啟動連續警示')
        } else if (curState === 2 && stageElapsed >= 3600) {
          manualTestStageTimeRef.current = simNow
          syncState(3, '手動測試程序：模擬列車通過 → 執行安全延遲並緩慢復歸')
        }
      }

      // 4. Automated full-cycle demo choreography (0 -> 1 -> 2 -> 3 -> 0)
      if (autoDemoRef.current) {
        const phaseElapsed = simNow - autoPhaseTimerRef.current
        if (curState === 0) {
          // Train slowly approaches from 78cm toward 48cm over 2.2s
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
          // Train closes in from 48cm to 22cm over 2.6s
          const progress = Math.min(1, phaseElapsed / 2600)
          const nextDist = Math.round(48 - progress * 26)
          if (nextDist !== distRef.current) {
            distRef.current = nextDist
            setDistanceCm(nextDist)
          }
          if (phaseElapsed >= 2600) {
            autoPhaseTimerRef.current = simNow
            syncState(2, '自動演示：列車進入危險區（≤ 25 cm），柵欄放下封閉')
          }
        } else if (curState === 2) {
          // Train passes closely (10~18 cm) then departs after 4.0s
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
            syncState(3, '自動演示：列車已通過（> 55 cm），進入安全確認復歸')
          }
        } else if (curState === 3) {
          // Train continues moving away while State 3 finishes delay + gate opening
          const nextDist = Math.min(78, Math.round(66 + (phaseElapsed / 3500) * 12))
          if (nextDist !== distRef.current) {
            distRef.current = nextDist
            setDistanceCm(nextDist)
          }
        }
      }

      // Throttle React state updates cleanly for clocks
      setBlinkTickYellow(yellowOn)
      setBlinkTickRed(redOn)
      setBuzzerPulseOn(buzzPulse)
      setSimMillis(Math.floor(simNow))

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [syncState])

  // Optional Web Audio buzzer synthesis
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
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        if (!AudioCtx) return
        const ctx = new AudioCtx()
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'square'
        osc.frequency.value = 980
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
          state === 2 ? 1180 : 880,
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
      // Ignore browser autoplay restrictions silently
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

  // Compute live LCD 2 lines
  const lcdLines: [string, string] =
    state === 0
      ? ['SAFE TO PASS', 'GATE OPEN']
      : state === 1
        ? ['TRAIN COMING', 'SLOW DOWN']
        : state === 2
          ? ['DANGER! STOP', 'GATE CLOSED']
          : resetHoldRemainingSec > 0
            ? ['TRAIN PASSED', `SAFE CHECK ${resetHoldRemainingSec.toFixed(1)}s`]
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
