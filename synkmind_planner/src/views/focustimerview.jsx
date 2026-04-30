import { useState, useEffect, useRef } from 'react'
import { useStore } from '../store/useStore'
import { Play, Pause, RotateCcw, Clock, CheckCircle, Plus, Edit2, Save, X } from 'lucide-react'

const TIMER_COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#14b8a6']

const minutesFromSeconds = (seconds) => Math.max(1, Math.round(seconds / 60))

export function FocusTimerView() {
  const {
    timerHistory,
    timerPresets,
    addTimerSession,
    addTimerPreset,
    updateTimerPreset,
  } = useStore()

  const safePresets = timerPresets?.length ? timerPresets : []
  const [mode, setMode] = useState(safePresets[0]?.id || 'pomodoro')
  const currentTimer = safePresets.find(timer => timer.id === mode) || safePresets[0]
  const [timeLeft, setTimeLeft] = useState(currentTimer?.duration || 25 * 60)
  const [isActive, setIsActive] = useState(false)
  const [newTimer, setNewTimer] = useState({ name: '', minutes: 25 })
  const [editingId, setEditingId] = useState(null)
  const [editTimer, setEditTimer] = useState({ name: '', minutes: 25, color: TIMER_COLORS[0] })
  const intervalRef = useRef(null)

  useEffect(() => {
    if (!currentTimer && safePresets[0]) {
      setMode(safePresets[0].id)
      setTimeLeft(safePresets[0].duration)
    }
  }, [currentTimer, safePresets])

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1)
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }

    if (timeLeft === 0 && isActive && currentTimer) {
      setIsActive(false)
      addTimerSession({ type: currentTimer.name, duration: currentTimer.duration })
    }

    return () => clearInterval(intervalRef.current)
  }, [isActive, timeLeft, currentTimer, addTimerSession])

  const toggleTimer = () => setIsActive(prev => !prev)

  const resetTimer = () => {
    setIsActive(false)
    clearInterval(intervalRef.current)
    setTimeLeft(currentTimer.duration)
  }

  const switchMode = (newMode) => {
    const nextTimer = safePresets.find(timer => timer.id === newMode)
    if (!nextTimer) return

    setIsActive(false)
    clearInterval(intervalRef.current)
    setMode(newMode)
    setTimeLeft(nextTimer.duration)
  }

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const addCustomTimer = (event) => {
    event.preventDefault()
    const name = newTimer.name.trim()
    const minutes = Number(newTimer.minutes)
    if (!name || !Number.isFinite(minutes) || minutes < 1) return

    const color = TIMER_COLORS[safePresets.length % TIMER_COLORS.length]
    addTimerPreset({ name, duration: Math.round(minutes) * 60, color })
    setNewTimer({ name: '', minutes: 25 })
  }

  const startEditing = (timer) => {
    setEditingId(timer.id)
    setEditTimer({
      name: timer.name,
      minutes: minutesFromSeconds(timer.duration),
      color: timer.color,
    })
  }

  const cancelEditing = () => {
    setEditingId(null)
    setEditTimer({ name: '', minutes: 25, color: TIMER_COLORS[0] })
  }

  const saveTimer = (timer) => {
    const name = editTimer.name.trim()
    const minutes = Number(editTimer.minutes)
    if (!name || !Number.isFinite(minutes) || minutes < 1) return

    const updatedTimer = {
      ...timer,
      name,
      duration: Math.round(minutes) * 60,
      color: editTimer.color,
    }

    updateTimerPreset(updatedTimer)
    if (timer.id === mode) {
      setIsActive(false)
      clearInterval(intervalRef.current)
      setTimeLeft(updatedTimer.duration)
    }
    cancelEditing()
  }

  if (!currentTimer) {
    return null
  }

  const progress = ((currentTimer.duration - timeLeft) / currentTimer.duration) * 100
  const currentColor = currentTimer.color
  const circumference = 2 * Math.PI * 110

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <div className="page-title">Focus Timer</div>
        <div className="page-subtitle">Create, rename, and tune your focus sessions</div>
      </div>

      <div className="card" style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 32px', marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 4, padding: 4, borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)', marginBottom: 36, flexWrap: 'wrap', justifyContent: 'center' }}>
          {safePresets.map(timer => (
            <button key={timer.id} onClick={() => switchMode(timer.id)} style={{
              padding: '8px 18px', borderRadius: 'var(--radius-sm)', border: 'none', cursor: 'pointer',
              fontSize: 12, fontWeight: 600, fontFamily: 'inherit', transition: 'all 0.15s',
              background: mode === timer.id ? 'var(--bg-secondary)' : 'transparent',
              color: mode === timer.id ? timer.color : 'var(--text-tertiary)',
              boxShadow: mode === timer.id ? 'var(--shadow-xs)' : 'none',
            }}>{timer.name}</button>
          ))}
        </div>

        <div style={{ position: 'relative', width: 240, height: 240, marginBottom: 36 }}>
          <svg width="240" height="240" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="120" cy="120" r="110" fill="transparent" stroke="var(--border-color)" strokeWidth="6" />
            <circle cx="120" cy="120" r="110" fill="transparent" stroke={currentColor} strokeWidth="6"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress / 100)}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{ fontSize: 48, fontWeight: 700, fontFamily: "'Inter', monospace", color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>
              {formatTime(timeLeft)}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 4 }}>{currentTimer.name}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button onClick={toggleTimer} className="btn-primary" style={{
            height: 48, padding: '0 32px', borderRadius: 24, fontSize: 13, fontWeight: 700, letterSpacing: '0.5px',
            background: currentColor,
          }}>
            {isActive ? <Pause size={18} /> : <Play size={18} />}
            {isActive ? 'PAUSE' : 'START'}
          </button>
          <button onClick={resetTimer} title="Reset timer" style={{
            width: 48, height: 48, borderRadius: 24, border: '1px solid var(--border-color)',
            background: 'var(--bg-tertiary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--text-tertiary)', transition: 'all 0.15s',
          }}>
            <RotateCcw size={18} />
          </button>
        </div>
      </div>

      <div className="card" style={{ width: '100%', marginBottom: 24 }}>
        <div className="card-title">Timers</div>

        <form onSubmit={addCustomTimer} className="timer-form-grid">
          <div>
            <label className="form-label">Custom Timer</label>
            <input
              className="form-input"
              value={newTimer.name}
              onChange={event => setNewTimer({ ...newTimer, name: event.target.value })}
              placeholder="Deep Work"
            />
          </div>
          <div>
            <label className="form-label">Minutes</label>
            <input
              className="form-input"
              type="number"
              min="1"
              max="240"
              value={newTimer.minutes}
              onChange={event => setNewTimer({ ...newTimer, minutes: event.target.value })}
            />
          </div>
          <button type="submit" className="btn-primary" style={{ height: 36 }}>
            <Plus size={15} /> Add
          </button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {safePresets.map((timer, i) => (
            <div key={timer.id} className="timer-row-grid" style={{
              padding: '12px 0',
              borderBottom: i < safePresets.length - 1 ? '1px solid var(--border-color)' : 'none',
            }}>
              {editingId === timer.id ? (
                <>
                  <input
                    className="form-input"
                    value={editTimer.name}
                    onChange={event => setEditTimer({ ...editTimer, name: event.target.value })}
                    aria-label="Timer name"
                  />
                  <input
                    className="form-input"
                    type="number"
                    min="1"
                    max="240"
                    value={editTimer.minutes}
                    onChange={event => setEditTimer({ ...editTimer, minutes: event.target.value })}
                    aria-label="Timer minutes"
                  />
                  <div style={{ display: 'flex', gap: 6 }}>
                    {TIMER_COLORS.map(color => (
                      <button
                        key={color}
                        type="button"
                        title={color}
                        onClick={() => setEditTimer({ ...editTimer, color })}
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          border: editTimer.color === color ? '2px solid var(--text-primary)' : '1px solid var(--border-color)',
                          background: color,
                          cursor: 'pointer',
                        }}
                      />
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                    <button className="btn-icon" type="button" onClick={() => saveTimer(timer)} title="Save timer"><Save size={14} /></button>
                    <button className="btn-icon" type="button" onClick={cancelEditing} title="Cancel"><X size={14} /></button>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: timer.color, flexShrink: 0 }} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{timer.name}</span>
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{minutesFromSeconds(timer.duration)} min</span>
                  <span style={{ fontSize: 11, color: mode === timer.id ? timer.color : 'var(--text-tertiary)', fontWeight: 700, textTransform: 'uppercase' }}>
                    {mode === timer.id ? 'Active' : ''}
                  </span>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button className="btn-icon" type="button" onClick={() => startEditing(timer)} title="Edit timer"><Edit2 size={14} /></button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ width: '100%' }}>
        <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Clock size={13} /> Session History
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {timerHistory.length === 0 && (
            <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-tertiary)', fontSize: 13 }}>
              Complete a focus session to see it here.
            </div>
          )}
          {timerHistory.map((session, i) => (
            <div key={session.id} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '10px 0',
              borderBottom: i < timerHistory.length - 1 ? '1px solid var(--border-color)' : 'none',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle size={14} color="var(--success)" />
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{session.type}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 12, color: 'var(--text-tertiary)' }}>
                <span>{Math.floor(session.duration / 60)} min</span>
                <span>{session.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
