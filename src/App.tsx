import { useCallback, useRef, useState } from 'react'
import { HeaderBar } from './components/HeaderBar'
import { InfoTabs } from './components/InfoTabs'
import { SimulatorPanel } from './components/SimulatorPanel'
import { SubsystemNav } from './components/SubsystemNav'
import { WiringCanvas } from './components/WiringCanvas'
import { useCrossingSimulation } from './hooks/useCrossingSimulation'
import type { SubsystemId } from './types/system'
import { exportBlueprintPng } from './utils/exportPng'

export default function App() {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const [activeSubsystem, setActiveSubsystem] = useState<SubsystemId>('all')
  const [hoveredWireId, setHoveredWireId] = useState<string | null>(null)
  const [isExporting, setIsExporting] = useState<boolean>(false)
  const [exportSuccessText, setExportSuccessText] = useState<string | null>(null)

  const {
    snapshot,
    selectState,
    setSensorDistance,
    triggerManualButton,
    toggleAutoDemo,
    toggleSound,
  } = useCrossingSimulation()

  const handleExportPng = useCallback(async () => {
    if (!svgRef.current || isExporting) return
    setIsExporting(true)
    setExportSuccessText(null)
    try {
      // Wait 2 animation frames so peak-lit LED state commits to the SVG DOM before cloning
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      )
      await exportBlueprintPng({
        svgElement: svgRef.current,
        activeSubsystem,
        currentState: snapshot.state,
        gateAngle: snapshot.gateAngle,
        scale: 2,
      })
      setExportSuccessText('已匯出 2x 高清 PNG')
      window.setTimeout(() => setExportSuccessText(null), 2600)
    } catch (err) {
      console.error('PNG 匯出失敗:', err)
      setExportSuccessText('匯出失敗，請重試')
      window.setTimeout(() => setExportSuccessText(null), 2600)
    } finally {
      setIsExporting(false)
    }
  }, [activeSubsystem, isExporting, snapshot.gateAngle, snapshot.state])

  return (
    <div className="min-h-screen xl:h-screen xl:overflow-hidden flex flex-col blueprint-grid text-slate-800">
      {/* Top Engineering Header + 2x HD PNG Export */}
      <HeaderBar
        snapshot={snapshot}
        isExporting={isExporting}
        exportSuccessText={exportSuccessText}
        onExportPng={handleExportPng}
        onToggleSound={toggleSound}
      />

      {/* Main Split Workspace: Left/Center 2.5D SVG Canvas + Right Info & Simulator Panel */}
      <main className="mx-auto w-full max-w-[1680px] flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_470px] xl:grid-rows-[minmax(0,1fr)] gap-3.5 p-3.5 xl:overflow-hidden">
        {/* Central SVG Coordinate 2.5D Engineering Diagram */}
        <WiringCanvas
          svgRef={svgRef}
          snapshot={snapshot}
          activeSubsystem={activeSubsystem}
          hoveredWireId={hoveredWireId}
          isExporting={isExporting}
          onHoverWire={setHoveredWireId}
          onTriggerButton={triggerManualButton}
        />

        {/* Right Side Panel: Top 4 Tabs + Bottom Simulator & Live Arduino Code */}
        <aside className="flex flex-col gap-3 min-w-0 min-h-0 xl:h-full xl:overflow-y-auto xl:pr-1">
          <InfoTabs
            snapshot={snapshot}
            hoveredWireId={hoveredWireId}
            onHoverWire={setHoveredWireId}
            onSelectState={selectState}
          />
          <SimulatorPanel
            snapshot={snapshot}
            onSelectState={selectState}
            onToggleAutoDemo={toggleAutoDemo}
            onChangeDistance={setSensorDistance}
            onTriggerButton={triggerManualButton}
          />
        </aside>
      </main>

      {/* Bottom 4-Subsystem Navigation Bar */}
      <SubsystemNav
        activeSubsystem={activeSubsystem}
        onSelectSubsystem={setActiveSubsystem}
      />
    </div>
  )
}
