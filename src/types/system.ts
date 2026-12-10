export type CrossingState = 0 | 1 | 2 | 3

export type SubsystemId = 'all' | 'signals' | 'actuator_lcd' | 'sensors'

export type InfoTabId = 'overview' | 'pinout' | 'specs' | 'flowchart'

export type BuzzerMode = 'off' | 'intermittent' | 'continuous'

export interface PinoutEntry {
  id: string
  category: 'LED 號誌' | '輸入與偵測' | '警示與執行器' | 'I2C 顯示器' | '共電與共地'
  moduleName: string
  componentPin: string
  arduinoPin: string
  wireColor: string
  wireColorName: string
  signalType: string
  subsystem: SubsystemId[]
  notes: string
}

export interface WireDefinition {
  id: string
  label: string
  shortTag: string
  fromModule: string
  fromPin: string
  toPin: string
  color: string
  strokeWidth?: number
  dashed?: boolean
  /** Cubic / smooth SVG path string in 1240x740 canvas coordinates */
  path: string
  startPoint: { x: number; y: number }
  endPoint: { x: number; y: number }
  tooltipPos: { x: number; y: number }
  subsystems: SubsystemId[]
  protocol: string
  description: string
  caution?: string
  /** Optional mapping to live simulation highlight */
  activeInStates?: CrossingState[]
  isPower?: boolean
}

export interface ComponentSpec {
  id: string
  name: string
  model: string
  voltage: string
  pinsUsed: string
  current: string
  subsystem: SubsystemId
  summary: string
  highlights: string[]
}

export interface ArduinoCodeBlock {
  id: string
  title: string
  stateMatch?: CrossingState
  lines: string[]
}

export interface SimulationSnapshot {
  state: CrossingState
  /** Smooth animated servo angle in degrees: 90 = open (vertical), 0 = closed (horizontal) */
  gateAngle: number
  /** Target servo angle */
  targetAngle: number
  /** Live LED on/off luminance states (already reflecting millis() blink) */
  leds: {
    green: boolean
    yellow: boolean
    red: boolean
  }
  /** Buzzer acoustic status */
  buzzerMode: BuzzerMode
  buzzerPulseOn: boolean
  /** I2C 1602 LCD two 16-char lines */
  lcdLines: [string, string]
  /** Ultrasonic distance reading (5 ~ 80 cm) */
  distanceCm: number
  /** INPUT_PULLUP button state (true = pressed -> LOW, false = released -> HIGH) */
  buttonPressed: boolean
  /** Simulated Arduino millis() counter */
  simMillis: number
  /** Remaining safety hold seconds during State 3 before raising gate */
  resetHoldRemainingSec: number
  /** Whether auto full-cycle demo is running */
  autoDemo: boolean
  /** Audio feedback enabled (Web Audio API) */
  soundEnabled: boolean
  /** Human-readable status log */
  stateReason: string
}
