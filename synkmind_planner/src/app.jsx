import { useRef, useState, useEffect } from 'react'
import { useStore } from './store/useStore'
import { 
  LayoutDashboard, Clock, CheckSquare, Calendar as CalendarIcon, 
  FileText, Plus, Sun, Moon, Trash2, Bell, Settings, Check, Inbox, Edit2, Users, LayoutGrid
} from 'lucide-react'
import { IconPicker } from './components/IconPicker'
import { TaskIcon } from './components/TaskIcon'

import { DashboardView } from './views/DashboardView'
import { CalendarView } from './views/CalendarView'
import { TasksView } from './views/TasksView'
import { NotesView } from './views/NotesView'
import { FocusTimerView } from './views/FocusTimerView'
import { NotificationsView } from './views/NotificationsView'
import { SettingsView } from './views/SettingsView'
import { DrawingBoardView } from './views/DrawingBoardView'

const UI_TEXT = {
  en: { dashboard: 'Dashboard', tasks: 'Tasks', calendar: 'Calendar', notes: 'Notes', focusTimer: 'Focus Timer', settings: 'Settings', projects: 'Projects' },
  ta: { dashboard: 'டாஷ்போர்டு', tasks: 'பணிகள்', calendar: 'நாட்காட்டி', notes: 'குறிப்புகள்', focusTimer: 'கவன டைமர்', settings: 'அமைப்புகள்', projects: 'திட்டங்கள்' },
  hi: { dashboard: 'डैशबोर्ड', tasks: 'कार्य', calendar: 'कैलेंडर', notes: 'नोट्स', focusTimer: 'फोकस टाइमर', settings: 'सेटिंग्स', projects: 'प्रोजेक्ट्स' },
  es: { dashboard: 'Panel', tasks: 'Tareas', calendar: 'Calendario', notes: 'Notas', focusTimer: 'Temporizador', settings: 'Ajustes', projects: 'Proyectos' },
  fr: { dashboard: 'Tableau', tasks: 'Tâches', calendar: 'Calendrier', notes: 'Notes', focusTimer: 'Minuteur', settings: 'Réglages', projects: 'Projets' },
}

const NAV_ITEMS = [
  { id: 'dashboard', labelKey: 'dashboard', icon: LayoutDashboard },
  { id: 'tasks', labelKey: 'tasks', icon: CheckSquare },
  { id: 'calendar', labelKey: 'calendar', icon: CalendarIcon },
  { id: 'notes', labelKey: 'notes', icon: FileText },
  { id: 'focus-timer', labelKey: 'focusTimer', icon: Clock },
]

function App() {
  const {
    theme,
    toggleTheme,
    projects,
    addProject,
    updateProject,
    deleteProject,
    selectedProjectId,
    setSelectedProject,
    teams = [],
    addTeam,
    updateTeam,
    deleteTeam,
    notifications = [],
    markNotificationRead,
    deleteNotification,
    clearNotifications,
    settings = {},
  } = useStore()
  const [currentView, setCurrentView] = useState(settings.startView || 'dashboard')
  const [newProjName, setNewProjName] = useState('')
  const [showProjInput, setShowProjInput] = useState(false)
  const [projectDraft, setProjectDraft] = useState({ name: '', color: '#3b82f6', icon: 'office-briefcase' })
  const [editingProjectId, setEditingProjectId] = useState(null)
  const [showProjectIconPicker, setShowProjectIconPicker] = useState(false)
  const [showTeamInput, setShowTeamInput] = useState(false)
  const [teamDraft, setTeamDraft] = useState({ name: '', modules: [] })
  const [showNotifications, setShowNotifications] = useState(false)
  const unreadNotifications = notifications.filter(notification => !notification.read).length
  const lastNotificationCount = useRef(notifications.length)
  const t = UI_TEXT[settings.language] || UI_TEXT.en
  const accentColor = settings.accentColor || '#3b82f6'
  const iconColor = settings.iconColor || accentColor
  const fontFamily = settings.fontFamily || 'Inter'

  useEffect(() => {
    document.body.classList.toggle('dark', theme === 'dark')
    document.body.classList.toggle('compact-ui', Boolean(settings.compactCards))
    document.documentElement.lang = settings.language || 'en'
    document.documentElement.style.setProperty('--brand-primary', accentColor)
    document.documentElement.style.setProperty('--brand-primary-light', `${accentColor}18`)
    document.documentElement.style.setProperty('--icon-color', iconColor)
    document.documentElement.style.setProperty('--app-font', `"${fontFamily}", "Inter", sans-serif`)
  }, [theme, settings.compactCards, settings.language, accentColor, iconColor, fontFamily])

  useEffect(() => {
    const existing = document.querySelector('[data-synkmind-font]')
    existing?.remove()
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.dataset.synkmindFont = 'true'
    link.href = `https://fonts.googleapis.com/css2?family=${fontFamily.replaceAll(' ', '+')}:wght@300;400;500;600;700;800&display=swap`
    document.head.appendChild(link)
  }, [fontFamily])

  useEffect(() => {
    if (notifications.length > lastNotificationCount.current && settings.notificationSound) {
      const AudioContext = window.AudioContext || window.webkitAudioContext
      if (AudioContext) {
        const audio = new AudioContext()
        const osc = audio.createOscillator()
        const gain = audio.createGain()
        osc.frequency.value = 880
        gain.gain.value = 0.04
        osc.connect(gain)
        gain.connect(audio.destination)
        osc.start()
        osc.stop(audio.currentTime + 0.12)
      }
    }
    lastNotificationCount.current = notifications.length
  }, [notifications.length, settings.notificationSound])

  const handleAddProject = () => {
    if (!newProjName.trim()) return
    addProject({ name: newProjName.trim(), color: projectDraft.color, icon: projectDraft.icon })
    setNewProjName('')
    setProjectDraft({ name: '', color: '#3b82f6', icon: 'office-briefcase' })
    setShowProjInput(false)
  }

  const handleProjectDelete = (id) => {
    if (window.confirm('Delete this project and its linked tasks, events, and notes?')) deleteProject(id)
  }

  const handleTeamAdd = () => {
    if (!teamDraft.name.trim()) return
    addTeam(teamDraft)
    setTeamDraft({ name: '', modules: [] })
    setShowTeamInput(false)
  }

  const toggleTeamModule = (module) => {
    setTeamDraft(current => ({
      ...current,
      modules: current.modules.includes(module)
        ? current.modules.filter(item => item !== module)
        : [...current.modules, module],
    }))
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <DashboardView />
      case 'calendar': return <CalendarView />
      case 'tasks': return <TasksView />
      case 'notes': return <NotesView />
      case 'focus-timer': return <FocusTimerView />
      case 'notifications': return <NotificationsView />
      case 'settings': return <SettingsView />
      case 'drawing-board': return <DrawingBoardView />
      default: return <DashboardView />
    }
  }

  return (
    <div className="app-shell">
      {/* ===== SIDEBAR ===== */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <h1>SynkMind</h1>
          <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle theme">
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`nav-item ${currentView === item.id ? 'active' : ''}`}
              onClick={() => setCurrentView(item.id)}
            >
              <item.icon size={18} />
              <span style={{ flex: 1 }}>{t[item.labelKey]}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-section-title">
          <span>{t.projects}</span>
          <button onClick={() => setShowProjInput(!showProjInput)}><Plus size={14} /></button>
        </div>

        {showProjInput && (
          <div className="project-compose">
            <input
              type="text"
              placeholder="Project name..."
              value={newProjName}
              onChange={e => setNewProjName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddProject()}
              autoFocus
            />
            <button onClick={() => setShowProjectIconPicker(true)} title="Choose project icon"><TaskIcon id={projectDraft.icon} color={projectDraft.color} /></button>
            <input type="color" value={projectDraft.color} onChange={event => setProjectDraft({ ...projectDraft, color: event.target.value })} title="Project color" />
            <button onClick={handleAddProject} title="Add project"><Plus size={13} /></button>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {projects.map(p => (
            <div key={p.id} className={`project-row ${selectedProjectId === p.id ? 'active' : ''}`} onClick={() => setSelectedProject(selectedProjectId === p.id ? '' : p.id)}>
              {editingProjectId === p.id ? (
                <div className="project-edit-row" onClick={event => event.stopPropagation()}>
                  <input className="form-input" value={p.name} onChange={event => updateProject({ ...p, name: event.target.value })} />
                  <input type="color" value={p.color} onChange={event => updateProject({ ...p, color: event.target.value })} />
                  <button className="btn-icon" onClick={() => setEditingProjectId(null)}><Check size={13} /></button>
                </div>
              ) : (
                <>
                  <div className="project-row-left">
                    <TaskIcon id={p.icon || 'office-briefcase'} color={p.color} size={16} />
                    <span>{p.name}</span>
                  </div>
                  <div className="project-actions">
                    <button className="delete-btn" onClick={event => { event.stopPropagation(); setEditingProjectId(p.id) }}><Edit2 size={13} /></button>
                    <button className="delete-btn" onClick={event => { event.stopPropagation(); handleProjectDelete(p.id) }}><Trash2 size={13} /></button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        <div className="sidebar-section-title" style={{ marginTop: 22 }}>
          <span>Teams</span>
          <button onClick={() => setShowTeamInput(!showTeamInput)}><Plus size={14} /></button>
        </div>

        {showTeamInput && (
          <div className="team-compose">
            <input className="form-input" placeholder="Team name..." value={teamDraft.name} onChange={event => setTeamDraft({ ...teamDraft, name: event.target.value })} />
            <div className="team-module-grid">
              {['Calendar','Dashboard','Tasks','Drawing Board','Timer','Admin/Member Panel','Roadmap Board'].map(module => (
                <button key={module} className={teamDraft.modules.includes(module) ? 'active' : ''} onClick={() => toggleTeamModule(module)}>{module}</button>
              ))}
            </div>
            <button className="btn-primary" onClick={handleTeamAdd}><Plus size={13} /> Add Team</button>
          </div>
        )}

        <div className="team-list">
          {teams.map(team => (
            <div key={team.id} className="team-row">
              <div>
                <div><Users size={14} /> {team.name}</div>
                <span>{team.modules?.join(', ') || 'Empty panel'}</span>
                <div className="team-module-links">
                  {(team.modules || []).map(module => (
                    <button key={module} onClick={() => {
                      if (module === 'Drawing Board') setCurrentView('drawing-board')
                      else if (module === 'Calendar') setCurrentView('calendar')
                      else if (module === 'Dashboard') setCurrentView('dashboard')
                      else if (module === 'Tasks') setCurrentView('tasks')
                      else if (module === 'Timer') setCurrentView('focus-timer')
                    }}>{module}</button>
                  ))}
                </div>
              </div>
              <button className="btn-danger" onClick={() => window.confirm('Delete this team panel?') && deleteTeam(team.id)}><Trash2 size={13} /></button>
            </div>
          ))}
          {teams.length === 0 && <div className="team-empty"><LayoutGrid size={14} /> Empty panel</div>}
        </div>

        <div className="sidebar-bottom">
          <button
            className={`nav-item ${currentView === 'settings' ? 'active' : ''}`}
            onClick={() => setCurrentView('settings')}
          >
            <Settings size={18} />
            <span style={{ flex: 1 }}>{t.settings}</span>
          </button>
        </div>
      </aside>
      {showProjectIconPicker && (
        <IconPicker
          value={projectDraft.icon}
          color={projectDraft.color}
          onSelect={icon => setProjectDraft({ ...projectDraft, icon })}
          onClose={() => setShowProjectIconPicker(false)}
        />
      )}

      {/* ===== MAIN ===== */}
      <div className="main-area">
        <header className="topbar">
          <div className="profile-chip">
            {settings.profilePicture ? (
              <img src={settings.profilePicture} alt="" />
            ) : (
              <span>{(settings.profileName || 'S').slice(0, 1).toUpperCase()}</span>
            )}
            <div>
              <strong>{settings.profileName || 'SynkMind User'}</strong>
              <small>{settings.profileRole || 'Productive mind'}</small>
            </div>
          </div>
          <div className="notification-popover-wrap">
            <button className="topbar-icon-btn" onClick={() => setShowNotifications(current => !current)} title="Notifications">
              <Bell size={18} />
              {unreadNotifications > 0 && <span className="topbar-badge">{unreadNotifications}</span>}
            </button>
            {showNotifications && (
              <div className="notification-popover">
                <div className="notification-popover-head">
                  <strong>Notifications</strong>
              <button className="btn-danger" onClick={() => window.confirm('Delete all notifications?') && clearNotifications()} title="Delete all notifications">
                    <Trash2 size={13} />
                  </button>
                </div>
                <div className="notification-popover-list">
                  {notifications.slice(0, 8).map(notification => (
                    <div key={notification.id} className={`notification-mini ${notification.read ? 'read' : ''}`}>
                      <div>
                        <strong>{notification.title}</strong>
                        <span>{notification.message}</span>
                        <small>{notification.createdAt}</small>
                      </div>
                      <div className="notification-mini-actions">
                        {!notification.read && (
                          <button className="btn-icon" onClick={() => markNotificationRead(notification.id)} title="Mark read"><Check size={13} /></button>
                        )}
                        <button className="btn-danger" onClick={() => window.confirm('Delete this notification?') && deleteNotification(notification.id)} title="Delete"><Trash2 size={13} /></button>
                      </div>
                    </div>
                  ))}
                  {notifications.length === 0 && (
                    <div className="empty-state">
                      <Inbox size={16} />
                      No notifications yet.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </header>
        <div className="main-scroll">
          {renderView()}
        </div>
      </div>
    </div>
  )
}

export default App
