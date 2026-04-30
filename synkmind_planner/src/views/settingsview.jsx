import { useStore } from '../store/useStore'
import { Bell, Globe2, Palette, User, LayoutDashboard, CalendarDays, CheckSquare, Type, Image, SlidersHorizontal } from 'lucide-react'

const languages = [
  { value: 'en', label: 'English' },
  { value: 'ta', label: 'Tamil' },
  { value: 'hi', label: 'Hindi' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
]

const fonts = ['Inter', 'Roboto', 'Poppins', 'Montserrat', 'Lato', 'Nunito', 'Merriweather', 'Source Sans 3']
const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#64748b']

function SettingBlock({ icon: Icon, title, subtitle, children }) {
  return (
    <section className="settings-list-card">
      <div className="settings-list-head">
        <div className="settings-list-icon"><Icon size={17} /></div>
        <div>
          <h3>{title}</h3>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      <div className="settings-list-body">{children}</div>
    </section>
  )
}

function SwitchRow({ label, checked, onChange }) {
  return (
    <label className="switch-row">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} />
    </label>
  )
}

export function SettingsView() {
  const { theme, setTheme, settings = {}, updateSettings, projects, timerPresets = [] } = useStore()

  const setSetting = (field, value) => {
    updateSettings({ [field]: value })
  }

  const handleProfileImage = (file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setSetting('profilePicture', reader.result)
    reader.readAsDataURL(file)
  }

  return (
    <div style={{ maxWidth: 960, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <div className="page-title">Settings</div>
          <div className="page-subtitle">Profile, preferences, language, defaults, and notification controls</div>
        </div>
      </div>

      <div className="settings-list">
        <SettingBlock icon={User} title="Profile" subtitle="Used in the top bar and workspace identity">
          <div className="profile-settings-row">
            <div className="profile-preview">
              {settings.profilePicture ? <img src={settings.profilePicture} alt="" /> : <span>{(settings.profileName || 'S').slice(0, 1).toUpperCase()}</span>}
            </div>
            <div className="settings-form-grid">
              <div>
                <label className="form-label">Display Name</label>
                <input className="form-input" value={settings.profileName || ''} onChange={event => setSetting('profileName', event.target.value)} />
              </div>
              <div>
                <label className="form-label">Role</label>
                <input className="form-input" value={settings.profileRole || ''} onChange={event => setSetting('profileRole', event.target.value)} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Profile Picture URL</label>
                <div className="input-with-icon">
                  <Image size={15} />
                  <input className="form-input" value={settings.profilePicture || ''} onChange={event => setSetting('profilePicture', event.target.value)} placeholder="https://..." />
                </div>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Upload Profile Picture</label>
                <input className="form-input" type="file" accept="image/*" onChange={event => handleProfileImage(event.target.files?.[0])} />
              </div>
            </div>
          </div>
        </SettingBlock>

        <SettingBlock icon={Palette} title="Preferences Themes" subtitle="Works in both dark and light mode">
          <div className="settings-stack">
            <div>
              <label className="form-label">Mode</label>
              <div className="segmented-control">
                {['light', 'dark'].map(option => (
                  <button key={option} className={theme === option ? 'active' : ''} onClick={() => setTheme(option)}>
                    {option.charAt(0).toUpperCase() + option.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="form-label">Accent Color</label>
              <div className="settings-color-row">
                {colors.map(color => (
                  <button
                    key={color}
                    className={`settings-color ${settings.accentColor === color ? 'active' : ''}`}
                    style={{ background: color }}
                    onClick={() => setSetting('accentColor', color)}
                    title={color}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="form-label">Icon Color</label>
              <div className="settings-color-row">
                {colors.map(color => (
                  <button
                    key={color}
                    className={`settings-color ${settings.iconColor === color ? 'active' : ''}`}
                    style={{ background: color }}
                    onClick={() => setSetting('iconColor', color)}
                    title={color}
                  />
                ))}
              </div>
            </div>
          </div>
        </SettingBlock>

        <SettingBlock icon={Type} title="Fonts" subtitle="Loads Google Fonts and applies them to the app">
          <div className="font-grid">
            {fonts.map(font => (
              <button
                key={font}
                className={`font-option ${settings.fontFamily === font ? 'active' : ''}`}
                style={{ fontFamily: `"${font}", sans-serif` }}
                onClick={() => setSetting('fontFamily', font)}
              >
                {font}
              </button>
            ))}
          </div>
        </SettingBlock>

        <SettingBlock icon={Globe2} title="Languages" subtitle="Changes navigation language immediately">
          <select className="form-select" value={settings.language || 'en'} onChange={event => setSetting('language', event.target.value)}>
            {languages.map(language => <option key={language.value} value={language.value}>{language.label}</option>)}
          </select>
        </SettingBlock>

        <SettingBlock icon={LayoutDashboard} title="Website Defaults" subtitle="Controls startup view and density">
          <div className="settings-form-grid">
            <div>
              <label className="form-label">Start View</label>
              <select className="form-select" value={settings.startView || 'dashboard'} onChange={event => setSetting('startView', event.target.value)}>
                <option value="dashboard">Dashboard</option>
                <option value="tasks">Tasks</option>
                <option value="calendar">Calendar</option>
                <option value="notes">Notes</option>
                <option value="focus-timer">Focus Timer</option>
                <option value="settings">Settings</option>
              </select>
            </div>
            <div>
              <label className="form-label">Card Density</label>
              <select className="form-select" value={settings.compactCards ? 'compact' : 'comfortable'} onChange={event => setSetting('compactCards', event.target.value === 'compact')}>
                <option value="comfortable">Comfortable</option>
                <option value="compact">Compact</option>
              </select>
            </div>
          </div>
        </SettingBlock>

        <SettingBlock icon={Bell} title="Notifications" subtitle="Choose what gets logged in the notification popover">
          <div className="settings-toggle-list two-column">
            <SwitchRow label="Enable notification history" checked={settings.notificationsEnabled !== false} onChange={value => setSetting('notificationsEnabled', value)} />
            <SwitchRow label="Sound alerts" checked={Boolean(settings.notificationSound)} onChange={value => setSetting('notificationSound', value)} />
            <SwitchRow label="Tasks" checked={settings.notifyTasks !== false} onChange={value => setSetting('notifyTasks', value)} />
            <SwitchRow label="Events" checked={settings.notifyEvents !== false} onChange={value => setSetting('notifyEvents', value)} />
            <SwitchRow label="Notes" checked={settings.notifyNotes !== false} onChange={value => setSetting('notifyNotes', value)} />
            <SwitchRow label="Timers" checked={settings.notifyTimers !== false} onChange={value => setSetting('notifyTimers', value)} />
            <SwitchRow label="Updates" checked={settings.notifyUpdates !== false} onChange={value => setSetting('notifyUpdates', value)} />
            <SwitchRow label="Deletes" checked={settings.notifyDeletes !== false} onChange={value => setSetting('notifyDeletes', value)} />
          </div>
        </SettingBlock>

        <SettingBlock icon={CalendarDays} title="Calendar Controls" subtitle="Keeps calendar aligned with your preferred workflow">
          <div className="settings-form-grid">
            <div>
              <label className="form-label">Default Calendar View</label>
              <select className="form-select" value={settings.defaultCalendarView || 'week'} onChange={event => setSetting('defaultCalendarView', event.target.value)}>
                <option value="day">Day</option>
                <option value="week">Week</option>
                <option value="month">Month</option>
                <option value="year">Year</option>
              </select>
            </div>
            <div>
              <label className="form-label">Available Projects</label>
              <div className="settings-static-field">{projects.length} project{projects.length !== 1 ? 's' : ''}</div>
            </div>
          </div>
        </SettingBlock>

        <SettingBlock icon={CheckSquare} title="Task Controls" subtitle="Defaults used when creating new tasks">
          <div className="settings-form-grid">
            <div>
              <label className="form-label">Default Task Status</label>
              <select className="form-select" value={settings.defaultTaskStatus || 'backlog'} onChange={event => setSetting('defaultTaskStatus', event.target.value)}>
                <option value="backlog">Backlog</option>
                <option value="in-progress">In Progress</option>
                <option value="urgent-important">Urgent & Important</option>
                <option value="important-schedule">Important Schedule</option>
              </select>
            </div>
            <SwitchRow label="Auto-archive done tasks" checked={Boolean(settings.autoArchiveDoneTasks)} onChange={value => setSetting('autoArchiveDoneTasks', value)} />
          </div>
        </SettingBlock>

        <SettingBlock icon={SlidersHorizontal} title="Workspace Summary" subtitle="Read-only configuration counts">
          <div className="settings-summary-row">
            <div className="settings-static-field">{timerPresets.length} timer presets</div>
            <div className="settings-static-field">{projects.length} projects</div>
          </div>
        </SettingBlock>
      </div>
    </div>
  )
}
