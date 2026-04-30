import { useState } from 'react'
import { useStore } from '../store/useStore'
import { Plus, Trash2, Edit2 } from 'lucide-react'
import { IconPicker } from '../components/IconPicker'
import { TaskIcon } from '../components/TaskIcon'

export function TasksView() {
  const { tasks, addTask, updateTask, deleteTask, projects, selectedProjectId, settings = {} } = useStore()
  const [isEditing, setIsEditing] = useState(null)
  const [formData, setFormData] = useState({ title: '', status: settings.defaultTaskStatus || 'backlog', projectId: selectedProjectId || '', icon: 'office-task' })
  const [showIconPicker, setShowIconPicker] = useState(false)
  const visibleTasks = selectedProjectId ? tasks.filter(task => task.projectId === selectedProjectId) : tasks

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.title.trim()) return
    if (isEditing) {
      updateTask({ ...formData, id: isEditing })
      setIsEditing(null)
    } else {
      addTask(formData)
    }
    setFormData({ title: '', status: settings.defaultTaskStatus || 'backlog', projectId: selectedProjectId || projects[0]?.id || '', icon: 'office-task' })
  }

  const handleEdit = (task) => {
    setIsEditing(task.id)
    setFormData({ title: task.title, status: task.status, projectId: task.projectId || '', icon: task.icon || 'office-task' })
  }

  const cancelEdit = () => {
    setIsEditing(null)
    setFormData({ title: '', status: settings.defaultTaskStatus || 'backlog', projectId: selectedProjectId || projects[0]?.id || '', icon: 'office-task' })
  }

  const statusLabels = {
    'backlog': 'Backlog',
    'in-progress': 'In Progress',
    'done': 'Done',
    'urgent-important': 'Urgent & Important',
    'important-schedule': 'Important (Schedule)',
    'urgent-delegate': 'Urgent (Delegate)',
    'eliminate': 'Eliminate',
  }

  const statusColors = {
    'backlog': 'var(--text-tertiary)',
    'in-progress': 'var(--brand-primary)',
    'done': 'var(--success)',
    'urgent-important': 'var(--danger)',
    'important-schedule': 'var(--info)',
    'urgent-delegate': 'var(--warning)',
    'eliminate': 'var(--text-tertiary)',
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <div className="page-title">Tasks</div>
          <div className="page-subtitle">Manage your tasks across all projects</div>
        </div>
      </div>

      {/* Form */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-title">{isEditing ? 'Edit Task' : 'Add New Task'}</div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <label className="form-label">Title</label>
            <input
              type="text"
              className="form-input"
              placeholder="What needs to be done?"
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="form-label">Icon</label>
            <button type="button" className="icon-field-btn" onClick={() => setShowIconPicker(true)}>
              <TaskIcon id={formData.icon} color="var(--brand-primary)" />
            </button>
          </div>
          <div style={{ minWidth: 140 }}>
            <label className="form-label">Project</label>
            <select className="form-select" value={formData.projectId} onChange={e => setFormData({ ...formData, projectId: e.target.value })}>
              <option value="">No project</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div style={{ minWidth: 160 }}>
            <label className="form-label">Status</label>
            <select className="form-select" value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
              {Object.entries(statusLabels).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn-primary" style={{ height: 36 }}>
              <Plus size={15} />
              {isEditing ? 'Update' : 'Add'}
            </button>
            {isEditing && (
              <button type="button" className="btn-secondary" style={{ height: 36 }} onClick={cancelEdit}>Cancel</button>
            )}
          </div>
        </form>
      </div>

      {/* Task List */}
      <div className="card">
        <div className="card-title">{selectedProjectId ? 'Project Tasks' : 'All Tasks'} ({visibleTasks.length})</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {visibleTasks.map((task, i) => {
            const proj = projects.find(p => p.id === task.projectId)
            return (
              <div key={task.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 0',
                borderBottom: i < tasks.length - 1 ? '1px solid var(--border-color)' : 'none',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <TaskIcon id={task.icon || proj?.icon || 'office-task'} color={statusColors[task.status] || 'var(--text-tertiary)'} />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 3 }}>{task.title}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{
                        fontSize: 10, fontWeight: 600, letterSpacing: '0.5px',
                        padding: '2px 8px', borderRadius: 20,
                        background: 'var(--bg-tertiary)', color: statusColors[task.status] || 'var(--text-tertiary)'
                      }}>
                        {(statusLabels[task.status] || task.status).toUpperCase()}
                      </span>
                      {proj && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-tertiary)' }}>
                          <span style={{ width: 6, height: 6, borderRadius: '50%', background: proj.color, display: 'inline-block' }} />
                          {proj.name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button className="btn-icon" onClick={() => handleEdit(task)} title="Edit"><Edit2 size={14} /></button>
                  <button className="btn-danger" onClick={() => window.confirm('Delete this task?') && deleteTask(task.id)} title="Delete"><Trash2 size={14} /></button>
                </div>
              </div>
            )
          })}
          {visibleTasks.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-tertiary)', fontSize: 13 }}>
              No tasks yet. Create one above to get started.
            </div>
          )}
        </div>
      </div>
      {showIconPicker && (
        <IconPicker
          value={formData.icon}
          color="var(--brand-primary)"
          onSelect={icon => setFormData({ ...formData, icon })}
          onClose={() => setShowIconPicker(false)}
        />
      )}
    </div>
  )
}
