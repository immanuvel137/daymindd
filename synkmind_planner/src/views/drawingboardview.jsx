import { useRef, useState } from 'react'
import { Eraser, Grid3X3, MousePointer2, Pen, Pencil, Type } from 'lucide-react'

export function DrawingBoardView() {
  const canvasRef = useRef(null)
  const [tool, setTool] = useState('pen')
  const [color, setColor] = useState('#3b82f6')
  const [thickness, setThickness] = useState(4)
  const [opacity, setOpacity] = useState(1)
  const [surface, setSurface] = useState('grid')
  const [drawing, setDrawing] = useState(false)

  const getPoint = (event) => {
    const rect = canvasRef.current.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  const start = (event) => {
    if (tool === 'select') return
    const ctx = canvasRef.current.getContext('2d')
    const point = getPoint(event)
    if (tool === 'text') {
      const text = window.prompt('Text')
      if (!text) return
      ctx.globalAlpha = opacity
      ctx.fillStyle = color
      ctx.font = `${Math.max(14, thickness * 5)}px Inter, sans-serif`
      ctx.fillText(text, point.x, point.y)
      return
    }
    setDrawing(true)
    ctx.beginPath()
    ctx.moveTo(point.x, point.y)
  }

  const move = (event) => {
    if (!drawing) return
    const ctx = canvasRef.current.getContext('2d')
    const point = getPoint(event)
    ctx.globalAlpha = opacity
    ctx.lineWidth = thickness
    ctx.lineCap = tool === 'pencil' ? 'butt' : 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = tool === 'eraser' ? getComputedStyle(document.body).getPropertyValue('--bg-secondary') : color
    ctx.lineTo(point.x, point.y)
    ctx.stroke()
  }

  const stop = () => setDrawing(false)

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <div className="page-title">Drawing Board</div>
          <div className="page-subtitle">Pen, pencil, eraser, opacity, text, color, selection, grid, dots, rules, and blank surfaces</div>
        </div>
      </div>
      <div className="drawing-shell">
        <div className="drawing-toolbar">
          {[
            ['select', MousePointer2],
            ['pen', Pen],
            ['pencil', Pencil],
            ['eraser', Eraser],
            ['text', Type],
          ].map(([name, Icon]) => (
            <button key={name} className={tool === name ? 'active' : ''} onClick={() => setTool(name)} title={name}><Icon size={16} /></button>
          ))}
          <label>Size <input type="range" min="1" max="24" value={thickness} onChange={event => setThickness(Number(event.target.value))} /></label>
          <label>Opacity <input type="range" min="0.1" max="1" step="0.1" value={opacity} onChange={event => setOpacity(Number(event.target.value))} /></label>
          <input type="color" value={color} onChange={event => setColor(event.target.value)} />
          <select className="form-select" value={surface} onChange={event => setSurface(event.target.value)}>
            <option value="grid">Grid</option>
            <option value="dots">Dots</option>
            <option value="rules">Rules</option>
            <option value="none">None</option>
          </select>
        </div>
        <div className={`drawing-canvas-wrap ${surface}`}>
          <canvas ref={canvasRef} width="1100" height="680" onMouseDown={start} onMouseMove={move} onMouseUp={stop} onMouseLeave={stop} />
        </div>
      </div>
    </div>
  )
}
