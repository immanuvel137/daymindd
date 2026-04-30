import { useState } from 'react'
import { useStore } from '../store/useStore'
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  X,
  Clock,
  CalendarDays,
  CheckSquare,
  AlignLeft,
  MapPin,
  Repeat,
  Target,
} from 'lucide-react'
import {
  format,
  addDays,
  subDays,
  startOfWeek,
  startOfMonth,
  getDaysInMonth,
  getDay,
  differenceInCalendarDays,
  differenceInCalendarWeeks,
  differenceInCalendarMonths,
  differenceInCalendarYears,
} from 'date-fns'
import { IconPicker } from '../components/IconPicker'
import { TaskIcon } from '../components/TaskIcon'

const COLORS = {
  blue: '#3b82f6',
  green: '#10b981',
  orange: '#f59e0b',
  purple: '#8b5cf6',
  red: '#ef4444',
}

const WEEK_DAYS = [
  { label: 'S', value: 0 },
  { label: 'M', value: 1 },
  { label: 'T', value: 2 },
  { label: 'W', value: 3 },
  { label: 'T', value: 4 },
  { label: 'F', value: 5 },
  { label: 'S', value: 6 },
]

const createRecurrence = (date) => ({
  type: 'none',
  interval: 1,
  unit: 'week',
  days: [getDay(new Date(`${date}T00:00:00`))],
  ends: 'never',
  endDate: '',
  occurrences: 13,
})

const createDraft = (date, time) => ({
  type: 'event',
  title: '',
  date,
  endDate: date,
  time,
  duration: 60,
  allDay: false,
  color: 'blue',
  location: '',
  description: '',
  projectId: '',
  status: 'backlog',
  icon: 'office-calendar',
  recurrence: createRecurrence(date),
})

const parseDate = (date) => new Date(`${date}T00:00:00`)
const dateKey = (date) => format(date, 'yyyy-MM-dd')
const isSameDate = (a, b) => a === b

const recurrenceLabel = (item, date) => {
  const recurrence = item.recurrence || { type: 'none' }
  if (recurrence.type === 'none') return 'Does not repeat'
  if (recurrence.type === 'daily') return 'Daily'
  if (recurrence.type === 'weekly') return `Weekly on ${format(parseDate(date), 'EEEE')}`
  if (recurrence.type === 'monthly') return `Monthly on day ${format(parseDate(date), 'd')}`
  if (recurrence.type === 'yearly') return `Annually on ${format(parseDate(date), 'MMMM d')}`
  if (recurrence.type === 'weekdays') return 'Every weekday (Monday to Friday)'
  if (recurrence.type === 'custom') return `Every ${recurrence.interval || 1} ${recurrence.unit}${Number(recurrence.interval) > 1 ? 's' : ''}`
  return 'Does not repeat'
}

const recurrenceMatchesCore = (item, targetDate) => {
  const recurrence = item.recurrence || { type: 'none' }
  const start = parseDate(item.date)
  const target = parseDate(targetDate)
  if (target < start) return false
  if (recurrence.type === 'none') return isSameDate(item.date, targetDate)

  const day = getDay(target)
  if (recurrence.type === 'daily') return differenceInCalendarDays(target, start) % 1 === 0
  if (recurrence.type === 'weekly') return differenceInCalendarWeeks(target, start) % 1 === 0 && day === getDay(start)
  if (recurrence.type === 'monthly') return differenceInCalendarMonths(target, start) % 1 === 0 && target.getDate() === start.getDate()
  if (recurrence.type === 'yearly') return differenceInCalendarYears(target, start) % 1 === 0 && target.getMonth() === start.getMonth() && target.getDate() === start.getDate()
  if (recurrence.type === 'weekdays') return day >= 1 && day <= 5

  if (recurrence.type === 'custom') {
    const interval = Math.max(1, Number(recurrence.interval) || 1)
    if (recurrence.unit === 'day') return differenceInCalendarDays(target, start) % interval === 0
    if (recurrence.unit === 'week') {
      const days = recurrence.days?.length ? recurrence.days : [getDay(start)]
      return differenceInCalendarWeeks(target, start) % interval === 0 && days.includes(day)
    }
    if (recurrence.unit === 'month') return differenceInCalendarMonths(target, start) % interval === 0 && target.getDate() === start.getDate()
    if (recurrence.unit === 'year') return differenceInCalendarYears(target, start) % interval === 0 && target.getMonth() === start.getMonth() && target.getDate() === start.getDate()
  }

  return false
}

const occursOnDate = (item, targetDate) => {
  if (!recurrenceMatchesCore(item, targetDate)) return false
  const recurrence = item.recurrence || { type: 'none' }
  if (recurrence.type === 'none') return true
  if (recurrence.ends === 'on' && recurrence.endDate && parseDate(targetDate) > parseDate(recurrence.endDate)) return false
  if (recurrence.ends === 'after') {
    const max = Math.max(1, Number(recurrence.occurrences) || 1)
    let count = 0
    for (let cursor = parseDate(item.date); cursor <= parseDate(targetDate); cursor = addDays(cursor, 1)) {
      if (recurrenceMatchesCore(item, dateKey(cursor))) count += 1
    }
    return count <= max
  }
  return true
}

export function CalendarView() {
  const { events, addEvent, deleteEvent, tasks, addTask, deleteTask, projects, selectedProjectId, settings = {} } = useStore()
  const [view, setView] = useState(settings.defaultCalendarView || 'week')
  const [currentDate, setCurrentDate] = useState(new Date())
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [showCustomRecurrence, setShowCustomRecurrence] = useState(false)
  const [draft, setDraft] = useState(createDraft(format(new Date(), 'yyyy-MM-dd'), '09:00'))
  const [showIconPicker, setShowIconPicker] = useState(false)

  const calendarItems = [
    ...events.filter(event => !selectedProjectId || event.projectId === selectedProjectId).map(event => ({ ...event, itemType: 'event' })),
    ...tasks.filter(task => task.date).map(task => ({
      ...task,
      itemType: 'task',
      color: 'green',
      time: task.time || '09:00',
      recurrence: task.recurrence || { type: 'none' },
    })).filter(task => !selectedProjectId || task.projectId === selectedProjectId),
  ]

  const handlePrev = () => {
    const d = new Date(currentDate)
    if (view === 'day') setCurrentDate(subDays(d, 1))
    else if (view === 'week') setCurrentDate(subDays(d, 7))
    else if (view === 'month') { d.setMonth(d.getMonth() - 1); setCurrentDate(new Date(d)) }
    else if (view === 'year') { d.setFullYear(d.getFullYear() - 1); setCurrentDate(new Date(d)) }
  }

  const handleNext = () => {
    const d = new Date(currentDate)
    if (view === 'day') setCurrentDate(addDays(d, 1))
    else if (view === 'week') setCurrentDate(addDays(d, 7))
    else if (view === 'month') { d.setMonth(d.getMonth() + 1); setCurrentDate(new Date(d)) }
    else if (view === 'year') { d.setFullYear(d.getFullYear() + 1); setCurrentDate(new Date(d)) }
  }

  const openModal = (date, time, type = 'event') => {
    const selectedDate = date || format(new Date(), 'yyyy-MM-dd')
    setDraft({ ...createDraft(selectedDate, time || '09:00'), type, projectId: selectedProjectId || projects[0]?.id || '' })
    setShowCustomRecurrence(false)
    setIsModalOpen(true)
  }

  const updateDraft = (field, value) => {
    setDraft(current => {
      const next = { ...current, [field]: value }
      if (field === 'date') {
        next.endDate = value
        next.recurrence = { ...next.recurrence, days: [getDay(parseDate(value))] }
      }
      return next
    })
  }

  const updateRecurrence = (patch) => {
    setDraft(current => ({
      ...current,
      recurrence: {
        ...current.recurrence,
        ...patch,
      },
    }))
  }

  const handleRecurrenceSelect = (value) => {
    if (value === 'custom') {
      updateRecurrence({ type: 'custom' })
      setShowCustomRecurrence(true)
      return
    }
    updateRecurrence({ type: value })
  }

  const handleSave = (event) => {
    event.preventDefault()
    if (!draft.title.trim()) return

    if (draft.type === 'task') {
      addTask({
        title: draft.title.trim(),
        date: draft.date,
        time: draft.time,
        projectId: draft.projectId,
        status: draft.status,
        description: draft.description,
        icon: draft.icon,
        recurrence: draft.recurrence,
      })
    } else {
      addEvent({
        title: draft.title.trim(),
        date: draft.date,
        endDate: draft.endDate,
        time: draft.time,
        duration: Number(draft.duration) || 60,
        allDay: draft.allDay,
        color: draft.color,
        location: draft.location,
        description: draft.description,
        projectId: draft.projectId,
        icon: draft.icon,
        recurrence: draft.recurrence,
      })
    }
    setIsModalOpen(false)
    setShowCustomRecurrence(false)
  }

  const itemsForDate = (date, time) => calendarItems.filter(item => {
    if (!occursOnDate(item, date)) return false
    if (!time) return true
    return (item.time || '09:00') === time
  })

  const removeItem = (event, item) => {
    event.stopPropagation()
    if (item.itemType === 'task') {
      if (window.confirm('Delete this task?')) deleteTask(item.id)
    } else if (window.confirm('Delete this event?')) deleteEvent(item.id)
  }

  const renderItemChip = (item, compact = false) => {
    const color = item.itemType === 'task' ? 'var(--success)' : COLORS[item.color] || 'var(--brand-primary)'
    return (
      <div key={`${item.itemType}-${item.id}`} className={`calendar-chip ${compact ? 'compact' : ''}`} style={{ background: color }}>
        <TaskIcon id={item.icon || (item.itemType === 'task' ? 'office-task' : 'office-calendar')} color="#fff" size={compact ? 11 : 13} />
        <span>{item.title}</span>
        {!compact && (
          <button onClick={event => removeItem(event, item)} title={`Delete ${item.itemType}`}>
            <Trash2 size={11} />
          </button>
        )}
      </div>
    )
  }

  const hours = Array.from({ length: 14 }, (_, i) => i + 7)

  const renderDayView = () => {
    const formattedDate = format(currentDate, 'yyyy-MM-dd')

    return (
      <div className="calendar-panel">
        <div className="calendar-day-heading">{format(currentDate, 'EEEE, MMMM d')}</div>
        {hours.map(hour => {
          const timeStr = `${hour.toString().padStart(2, '0')}:00`
          const dayItems = itemsForDate(formattedDate, timeStr)
          return (
            <div key={hour} onClick={() => openModal(formattedDate, timeStr)} className="calendar-time-row">
              <div className="calendar-time-label">{timeStr}</div>
              <div className="calendar-time-cell">
                {dayItems.map(item => renderItemChip(item))}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  const renderWeekView = () => {
    const weekStart = startOfWeek(currentDate)
    const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
    const todayStr = format(new Date(), 'yyyy-MM-dd')

    return (
      <div className="calendar-week-panel">
        <div className="calendar-week-header">
          <div />
          {weekDays.map(day => {
            const isToday = format(day, 'yyyy-MM-dd') === todayStr
            return (
              <div key={day.toString()} className={isToday ? 'today' : ''}>
                <div>{format(day, 'EEE')}</div>
                <strong>{format(day, 'd')}</strong>
              </div>
            )
          })}
        </div>

        {hours.map(hour => {
          const timeStr = `${hour.toString().padStart(2, '0')}:00`
          return (
            <div key={hour} className="calendar-week-row">
              <div className="calendar-time-label">{timeStr}</div>
              {weekDays.map(day => {
                const dayStr = format(day, 'yyyy-MM-dd')
                const dayItems = itemsForDate(dayStr, timeStr)
                return (
                  <div key={day.toString()} onClick={() => openModal(dayStr, timeStr)} className="calendar-week-cell">
                    {dayItems.map(item => renderItemChip(item))}
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>
    )
  }

  const renderMonthView = () => {
    const firstDay = startOfMonth(currentDate)
    const daysInMonth = getDaysInMonth(currentDate)
    const startDayOfWeek = getDay(firstDay)
    const cells = []

    for (let i = 0; i < startDayOfWeek; i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) cells.push(d)

    return (
      <div style={{ marginTop: 16 }}>
        <div className="calendar-month-weekdays">
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => <div key={d}>{d}</div>)}
        </div>
        <div className="calendar-month-grid">
          {cells.map((day, i) => {
            if (day === null) return <div key={`empty-${i}`} />
            const dayStr = `${format(currentDate, 'yyyy-MM')}-${day.toString().padStart(2, '0')}`
            const dayItems = itemsForDate(dayStr)
            const isToday = dayStr === format(new Date(), 'yyyy-MM-dd')
            return (
              <div key={i} onClick={() => openModal(dayStr, '09:00')} className={`calendar-month-cell ${isToday ? 'today' : ''}`}>
                <div className="calendar-month-date">{day}</div>
                {dayItems.slice(0, 4).map(item => renderItemChip(item, true))}
                {dayItems.length > 4 && <div className="calendar-more">+{dayItems.length - 4} more</div>}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const renderYearView = () => {
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
    const year = currentDate.getFullYear()
    return (
      <div className="calendar-year-grid">
        {months.map((month, idx) => {
          const count = calendarItems.filter(item => {
            const d = parseDate(item.date)
            return d.getMonth() === idx && d.getFullYear() === year
          }).length
          return (
            <div key={month} className="card" style={{ textAlign: 'center', padding: 20, cursor: 'pointer' }}
              onClick={() => { const d = new Date(currentDate); d.setMonth(idx); setCurrentDate(d); setView('month') }}
            >
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{month}</div>
              <div style={{ fontSize: 12, color: count > 0 ? 'var(--brand-primary)' : 'var(--text-tertiary)' }}>{count} item{count !== 1 ? 's' : ''}</div>
            </div>
          )
        })}
      </div>
    )
  }

  const views = ['day', 'week', 'month', 'year']
  const recurrenceOptions = [
    { value: 'none', label: 'Does not repeat' },
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: `Weekly on ${format(parseDate(draft.date), 'EEEE')}` },
    { value: 'monthly', label: `Monthly on day ${format(parseDate(draft.date), 'd')}` },
    { value: 'yearly', label: `Annually on ${format(parseDate(draft.date), 'MMMM d')}` },
    { value: 'weekdays', label: 'Every weekday (Monday to Friday)' },
    { value: 'custom', label: 'Custom...' },
  ]

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="calendar-header">
        <div className="calendar-title-row">
          <div className="page-title">{format(currentDate, 'MMMM yyyy')}</div>
          <div className="calendar-nav">
            <button className="btn-icon" onClick={handlePrev}><ChevronLeft size={16} /></button>
            <button className="btn-ghost" onClick={() => setCurrentDate(new Date())}>Today</button>
            <button className="btn-icon" onClick={handleNext}><ChevronRight size={16} /></button>
          </div>
        </div>
        <div className="calendar-actions">
          <div className="calendar-view-switch">
            {views.map(v => (
              <button key={v} onClick={() => setView(v)} className={view === v ? 'active' : ''}>{v.charAt(0).toUpperCase() + v.slice(1)}</button>
            ))}
          </div>
          <button className="btn-primary" onClick={() => openModal(null, null, 'event')}><Plus size={15} /> Event</button>
          <button className="btn-secondary" onClick={() => openModal(null, null, 'task')}><CheckSquare size={15} /> Task</button>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {view === 'day' && renderDayView()}
        {view === 'week' && renderWeekView()}
        {view === 'month' && renderMonthView()}
        {view === 'year' && renderYearView()}
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <form className="calendar-modal" onClick={event => event.stopPropagation()} onSubmit={handleSave}>
            <div className="calendar-modal-top">
              <button type="button" className="btn-icon" onClick={() => setIsModalOpen(false)}><X size={18} /></button>
              <button type="submit" className="btn-primary">Save</button>
            </div>

            <input
              className="calendar-title-input"
              type="text"
              placeholder={draft.type === 'task' ? 'Add task title' : 'Add title'}
              value={draft.title}
              onChange={event => updateDraft('title', event.target.value)}
              autoFocus
            />

            <div className="calendar-type-switch">
              <button type="button" className={draft.type === 'event' ? 'active' : ''} onClick={() => updateDraft('type', 'event')}>Event</button>
              <button type="button" className={draft.type === 'task' ? 'active' : ''} onClick={() => updateDraft('type', 'task')}>Task</button>
            </div>

            <div className="calendar-form-lines">
              <div className="calendar-form-line">
                <Clock size={16} />
                <div className="calendar-date-grid">
                  <input className="form-input" type="date" value={draft.date} onChange={event => updateDraft('date', event.target.value)} />
                  {draft.type === 'event' && <input className="form-input" type="date" value={draft.endDate} onChange={event => updateDraft('endDate', event.target.value)} />}
                  <input className="form-input" type="time" value={draft.time} onChange={event => updateDraft('time', event.target.value)} disabled={draft.allDay} />
                  {draft.type === 'event' && (
                    <label className="calendar-check-label">
                      <input type="checkbox" checked={draft.allDay} onChange={event => updateDraft('allDay', event.target.checked)} />
                      All day
                    </label>
                  )}
                </div>
              </div>

              <div className="calendar-form-line">
                <Repeat size={16} />
                <div className="calendar-recurrence-row">
                  <select className="form-select" value={draft.recurrence.type === 'custom' ? 'custom' : draft.recurrence.type} onChange={event => handleRecurrenceSelect(event.target.value)}>
                    {recurrenceOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                  <span>{recurrenceLabel(draft, draft.date)}</span>
                </div>
              </div>

              {draft.type === 'task' && (
                <div className="calendar-form-line">
                  <Target size={16} />
                  <select className="form-select" value={draft.projectId} onChange={event => updateDraft('projectId', event.target.value)}>
                    <option value="">My Tasks</option>
                    {projects.map(project => <option key={project.id} value={project.id}>{project.name}</option>)}
                  </select>
                </div>
              )}

              <div className="calendar-form-line">
                <CheckSquare size={16} />
                <button type="button" className="icon-field-btn" onClick={() => setShowIconPicker(true)}>
                  <TaskIcon id={draft.icon} color="var(--brand-primary)" />
                  Choose badge icon
                </button>
              </div>

              {draft.type === 'event' && (
                <>
                  <div className="calendar-form-line">
                    <Target size={16} />
                    <select className="form-select" value={draft.projectId} onChange={event => updateDraft('projectId', event.target.value)}>
                      <option value="">No project</option>
                      {projects.map(project => <option key={project.id} value={project.id}>{project.name}</option>)}
                    </select>
                  </div>
                  <div className="calendar-form-line">
                    <MapPin size={16} />
                    <input className="form-input" placeholder="Add location" value={draft.location} onChange={event => updateDraft('location', event.target.value)} />
                  </div>
                  <div className="calendar-form-line">
                    <CalendarDays size={16} />
                    <select className="form-select" value={draft.color} onChange={event => updateDraft('color', event.target.value)}>
                      {Object.keys(COLORS).map(color => <option key={color} value={color}>{color.charAt(0).toUpperCase() + color.slice(1)}</option>)}
                    </select>
                  </div>
                </>
              )}

              <div className="calendar-form-line">
                <AlignLeft size={16} />
                <textarea className="form-input" rows={4} placeholder="Add description" value={draft.description} onChange={event => updateDraft('description', event.target.value)} />
              </div>
            </div>
          </form>

          {showCustomRecurrence && (
            <div className="calendar-recurring-popover" onClick={event => event.stopPropagation()}>
              <div className="modal-title">Custom recurrence</div>
              <div className="calendar-repeat-every">
                <span>Repeat every</span>
                <input className="form-input" type="number" min="1" max="99" value={draft.recurrence.interval} onChange={event => updateRecurrence({ interval: event.target.value })} />
                <select className="form-select" value={draft.recurrence.unit} onChange={event => updateRecurrence({ unit: event.target.value })}>
                  <option value="day">day</option>
                  <option value="week">week</option>
                  <option value="month">month</option>
                  <option value="year">year</option>
                </select>
              </div>

              {draft.recurrence.unit === 'week' && (
                <>
                  <div className="form-label" style={{ marginTop: 18 }}>Repeat on</div>
                  <div className="calendar-weekday-picker">
                    {WEEK_DAYS.map(day => {
                      const active = draft.recurrence.days?.includes(day.value)
                      return (
                        <button
                          key={`${day.label}-${day.value}`}
                          type="button"
                          className={active ? 'active' : ''}
                          onClick={() => {
                            const days = draft.recurrence.days || []
                            const nextDays = active ? days.filter(value => value !== day.value) : [...days, day.value]
                            updateRecurrence({ days: nextDays.length ? nextDays : [getDay(parseDate(draft.date))] })
                          }}
                        >
                          {day.label}
                        </button>
                      )
                    })}
                  </div>
                </>
              )}

              <div className="form-label" style={{ marginTop: 20 }}>Ends</div>
              <div className="calendar-ends-list">
                <label><input type="radio" checked={draft.recurrence.ends === 'never'} onChange={() => updateRecurrence({ ends: 'never' })} /> Never</label>
                <label><input type="radio" checked={draft.recurrence.ends === 'on'} onChange={() => updateRecurrence({ ends: 'on' })} /> On <input className="form-input" type="date" value={draft.recurrence.endDate} onChange={event => updateRecurrence({ endDate: event.target.value, ends: 'on' })} /></label>
                <label><input type="radio" checked={draft.recurrence.ends === 'after'} onChange={() => updateRecurrence({ ends: 'after' })} /> After <input className="form-input" type="number" min="1" value={draft.recurrence.occurrences} onChange={event => updateRecurrence({ occurrences: event.target.value, ends: 'after' })} /> occurrences</label>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-ghost" onClick={() => setShowCustomRecurrence(false)}>Cancel</button>
                <button type="button" className="btn-primary" onClick={() => setShowCustomRecurrence(false)}>Done</button>
              </div>
            </div>
          )}
          {showIconPicker && (
            <IconPicker
              value={draft.icon}
              color="var(--brand-primary)"
              onSelect={icon => updateDraft('icon', icon)}
              onClose={() => setShowIconPicker(false)}
            />
          )}
        </div>
      )}
    </div>
  )
}
