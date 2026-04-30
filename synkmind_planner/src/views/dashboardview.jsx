import { useStore } from '../store/useStore'
import { Flag, Zap, Check } from 'lucide-react'

export function DashboardView() {
  const { tasks, updateTaskStatus, projects, events, notes, timerHistory } = useStore()

  const urgentImportant = tasks.filter(t => t.status === 'urgent-important')
  const importantSchedule = tasks.filter(t => t.status === 'important-schedule')
  const urgentDelegate = tasks.filter(t => t.status === 'urgent-delegate')
  const eliminate = tasks.filter(t => t.status === 'eliminate')
  const backlog = tasks.filter(t => t.status === 'backlog')
  const inProgress = tasks.filter(t => t.status === 'in-progress')
  const done = tasks.filter(t => t.status === 'done')

  const totalTasks = tasks.length
  const completedTasks = done.length
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-subtitle">Your productivity at a glance</div>
        </div>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'Total Tasks', value: totalTasks, color: 'var(--brand-primary)' },
          { label: 'In Progress', value: inProgress.length, color: 'var(--warning)' },
          { label: 'Completed', value: completedTasks, color: 'var(--success)' },
          { label: 'Focus Sessions', value: timerHistory.length, color: '#8b5cf6' },
        ].map(stat => (
          <div key={stat.label} className="card" style={{ padding: 20 }}>
            <div style={{ fontSize: 12, color: 'var(--text-tertiary)', fontWeight: 500, marginBottom: 6 }}>{stat.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: stat.color }}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Priority Matrix */}
      <div className="card" style={{ marginBottom: 28 }}>
        <div className="card-title">Priority Matrix (Eisenhower)</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {/* Urgent & Important */}
          <div style={{ padding: 16, borderRadius: 'var(--radius-md)', border: '1px solid rgba(239,68,68,0.2)', background: 'var(--danger-light)', minHeight: 100 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--danger)', letterSpacing: '0.5px', marginBottom: 10 }}>URGENT & IMPORTANT</div>
            {urgentImportant.map(t => (
              <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', fontSize: 12, marginBottom: 6 }}>
                <span>{t.title}</span>
                <Flag size={12} color="var(--danger)" />
              </div>
            ))}
            {urgentImportant.length === 0 && <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>No items</div>}
          </div>

          {/* Important (Schedule) */}
          <div style={{ padding: 16, borderRadius: 'var(--radius-md)', border: '1px solid rgba(59,130,246,0.2)', background: 'var(--info-light)', minHeight: 100 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--info)', letterSpacing: '0.5px', marginBottom: 10 }}>IMPORTANT (SCHEDULE)</div>
            {importantSchedule.map(t => (
              <div key={t.id} style={{ padding: '8px 10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', fontSize: 12, marginBottom: 6 }}>{t.title}</div>
            ))}
            {importantSchedule.length === 0 && <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>No items</div>}
          </div>

          {/* Urgent (Delegate) */}
          <div style={{ padding: 16, borderRadius: 'var(--radius-md)', border: '1px solid rgba(245,158,11,0.2)', background: 'var(--warning-light)', minHeight: 100 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--warning)', letterSpacing: '0.5px', marginBottom: 10 }}>URGENT (DELEGATE)</div>
            {urgentDelegate.map(t => (
              <div key={t.id} style={{ padding: '8px 10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', fontSize: 12, marginBottom: 6 }}>{t.title}</div>
            ))}
            {urgentDelegate.length === 0 && <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>No items</div>}
          </div>

          {/* Eliminate */}
          <div style={{ padding: 16, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', background: 'var(--bg-tertiary)', minHeight: 100 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-tertiary)', letterSpacing: '0.5px', marginBottom: 10 }}>ELIMINATE</div>
            {eliminate.map(t => (
              <div key={t.id} style={{ padding: '8px 10px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', fontSize: 12, marginBottom: 6, color: 'var(--text-tertiary)' }}>{t.title}</div>
            ))}
            {eliminate.length === 0 && <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>No items</div>}
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="card">
        <div className="card-title">Kanban Board</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
          {/* Backlog */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, paddingBottom: 8, borderBottom: '2px solid var(--border-color)' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--text-tertiary)' }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>Backlog</span>
              <span style={{ fontSize: 11, color: 'var(--text-tertiary)', background: 'var(--bg-tertiary)', padding: '1px 8px', borderRadius: 10, fontWeight: 600 }}>{backlog.length}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {backlog.map(task => {
                const proj = projects.find(p => p.id === task.projectId)
                return (
                  <div key={task.id} onClick={() => updateTaskStatus(task.id, 'in-progress')} style={{ padding: 14, background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'all 0.15s' }}>
                    <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>{task.title}</div>
                    {proj && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-tertiary)' }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: proj.color }} />
                        {proj.name}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* In Progress */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, paddingBottom: 8, borderBottom: '2px solid var(--brand-primary)' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--brand-primary)' }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--brand-primary)' }}>In Progress</span>
              <span style={{ fontSize: 11, color: 'var(--brand-primary)', background: 'var(--brand-primary-light)', padding: '1px 8px', borderRadius: 10, fontWeight: 600 }}>{inProgress.length}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {inProgress.map(task => {
                const proj = projects.find(p => p.id === task.projectId)
                return (
                  <div key={task.id} onClick={() => updateTaskStatus(task.id, 'done')} style={{ padding: 14, background: 'var(--bg-primary)', border: '2px solid rgba(59,130,246,0.3)', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 500 }}>{task.title}</span>
                      <Zap size={14} color="var(--brand-primary)" />
                    </div>
                    {proj && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-tertiary)' }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: proj.color }} />
                        {proj.name}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Done */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, paddingBottom: 8, borderBottom: '2px solid var(--success)' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success)' }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--success)' }}>Done</span>
              <span style={{ fontSize: 11, color: 'var(--success)', background: 'var(--success-light)', padding: '1px 8px', borderRadius: 10, fontWeight: 600 }}>{done.length}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {done.map(task => {
                const proj = projects.find(p => p.id === task.projectId)
                return (
                  <div key={task.id} onClick={() => updateTaskStatus(task.id, 'backlog')} style={{ padding: 14, background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', cursor: 'pointer', opacity: 0.6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 500, textDecoration: 'line-through', color: 'var(--text-tertiary)' }}>{task.title}</span>
                      <Check size={14} color="var(--success)" />
                    </div>
                    {proj && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-tertiary)' }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: proj.color }} />
                        {proj.name}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
