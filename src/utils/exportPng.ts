import { STATE_METADATA, SUBSYSTEM_VIEWS } from '../data/hardwareData'
import type { CrossingState, SubsystemId } from '../types/system'

interface ExportPngOptions {
  svgElement: SVGSVGElement
  activeSubsystem: SubsystemId
  currentState: CrossingState
  gateAngle: number
  scale?: number
}

/**
 * Exports the live SVG engineering wiring blueprint as a crisp 2x resolution PNG
 * (2480 x 1540 px including a clean engineering title banner for Word reports).
 * Strips any <foreignObject> nodes to avoid canvas tainting across browsers.
 */
export async function exportBlueprintPng({
  svgElement,
  activeSubsystem,
  currentState,
  gateAngle,
  scale = 2,
}: ExportPngOptions): Promise<string> {
  const viewBox = svgElement.viewBox.baseVal
  const baseWidth = viewBox && viewBox.width > 0 ? viewBox.width : 1240
  const baseHeight = viewBox && viewBox.height > 0 ? viewBox.height : 720

  const headerHeight = 56
  const outWidth = Math.round(baseWidth * scale)
  const outHeight = Math.round((baseHeight + headerHeight) * scale)

  // Clone SVG cleanly and remove any foreignObject elements (prevent canvas taint)
  const cloned = svgElement.cloneNode(true) as SVGSVGElement
  cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  cloned.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink')
  cloned.setAttribute('width', String(baseWidth * scale))
  cloned.setAttribute('height', String(baseHeight * scale))
  cloned.querySelectorAll('foreignObject').forEach((node) => node.remove())

  // Inject crisp font stack defaults inside the cloned SVG
  const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style')
  styleEl.textContent = `
    text { font-family: 'Noto Sans TC', 'Microsoft JhengHei', sans-serif; }
  `
  cloned.insertBefore(styleEl, cloned.firstChild)

  const serializer = new XMLSerializer()
  const svgString = serializer.serializeToString(cloned)
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(svgBlob)

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => reject(new Error('SVG 影像載入失敗，無法匯出 PNG'))
      image.src = url
    })

    const canvas = document.createElement('canvas')
    canvas.width = outWidth
    canvas.height = outHeight

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      throw new Error('瀏覽器無法初始化 2D Canvas 繪圖環境')
    }

    // 1. Warm Cream Blueprint Paper Background
    ctx.fillStyle = '#F9F7F2'
    ctx.fillRect(0, 0, outWidth, outHeight)

    // 2. Crisp Deep Blue Engineering Title Banner (ideal for pasting into Word reports)
    const bannerH = headerHeight * scale
    ctx.fillStyle = '#1E3A8A'
    ctx.fillRect(0, 0, outWidth, bannerH)

    const subsystemMeta =
      SUBSYSTEM_VIEWS.find((v) => v.id === activeSubsystem) ?? SUBSYSTEM_VIEWS[0]
    const stateMeta = STATE_METADATA[currentState]

    ctx.fillStyle = '#FFFFFF'
    ctx.font = `800 ${20 * scale}px "Noto Sans TC", "Microsoft JhengHei", sans-serif`
    ctx.textBaseline = 'middle'
    ctx.fillText(
      `鄉間平交道智慧柵欄系統 — Arduino Uno 互動接線圖（${subsystemMeta.label}）`,
      24 * scale,
      bannerH * 0.5,
    )

    // Right side status stamp
    ctx.fillStyle = '#DBEAFE'
    ctx.font = `700 ${13 * scale}px "JetBrains Mono", "Noto Sans TC", monospace`
    ctx.textAlign = 'right'
    ctx.fillText(
      `${stateMeta.name} | 柵欄 ${Math.round(gateAngle)}° | 2x HD (${outWidth}×${outHeight})`,
      outWidth - 24 * scale,
      bannerH * 0.5,
    )
    ctx.textAlign = 'left'

    // 3. Draw high-DPI rasterized SVG below banner
    ctx.drawImage(img, 0, bannerH, baseWidth * scale, baseHeight * scale)

    // 4. Convert to PNG Blob and trigger browser download
    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob)
          else reject(new Error('PNG 編碼失敗'))
        },
        'image/png',
        1.0,
      )
    })

    const filename = `railway-crossing-${activeSubsystem}-state${currentState}-2x.png`
    const downloadUrl = URL.createObjectURL(pngBlob)
    const anchor = document.createElement('a')
    anchor.href = downloadUrl
    anchor.download = filename
    document.body.appendChild(anchor)
    anchor.click()
    document.body.removeChild(anchor)

    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 4000)
    return filename
  } finally {
    URL.revokeObjectURL(url)
  }
}
