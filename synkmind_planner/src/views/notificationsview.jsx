import { useMemo } from 'react'
import { useStore } from '../store/useStore'
import { Bell, CalendarDays, CheckSquare, FileText, Trash2, Check, Clock, Inbox } from 'lucide-react'

const typeIcon = {
  event: CalendarDays,
  task: CheckSquare,
  note: FileText,
  system: Bell,
  reminder: Clock,
}

const getReminderItems = ({ events, tasks, notes }) => {
  const now = new Date()
  const inSevenDays = new Date(now)
  inSevenDays.setDate(now.getDate() + 7)

  const fromDateTime = (date, time = '09:00') => new Date(`${date}T${time}`)
  const isUpcoming = (date) => date >= now && date <= inSevenDays

  const eventReminders = events
    .filter(event => event.date && isUpcoming(fromDateTime(event.date, event.time)))
    .map(event => ({
      id: `event-${event.id}`,
      title: 'Upcoming event',
      message: `${event.title} at ${event.time || '09:00'}`,
      type: 'event',
      when: fromDateTime(event.date, event.time),
    }))

  const taskReminders = tasks
    .filter(task => task.date && isUpcoming(fromDateTime(task.date, task.time)))
    .map(task => ({
      id: `task-${task.id}`,
      title: 'Task deadline',
      message: `${task.title} at ${task.time || '09:00'}`,
      type: 'task',
      when: fromDateTime(task.date, task.time),
    }))

  const noteReminders = notes
    .filter(note => note.reminderAt && isUpcoming(new Date(note.reminderAt)))
    .map(note => ({
      id: `note-${note.id}`,
      title: 'Note reminder',
      message: note.title || 'Untitled note',
      type: 'note',
      when: new Date(note.reminderAt),
    }))

  return [...eventReminders, ...taskReminders, ...noteReminders]
    .sort((a, b) => a.when - b.when)
}

export function NotificationsView() {
  const {
    notifications = [],
    markNotificationRead,
    deleteNotification,
    clearNotifications,
    events,
    tasks,
    notes,
    settings = {},
    updateSettings,
  } = useStore()

  const unreadCount = notifications.filter(notification => !notification.read).length
  const upcomingReminders = useMemo(() => getReminderItems({ events, tasks, notes }), [events, tasks, notes])

  return (
    <div style={{ maxWidth: 920, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <div className="page-title">Notifications</div>
          <div className="page-subtitle">Reminder queue and notification history</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button
            className={`btn-secondary ${settings.notificationsEnabled === false ? '' : 'active'}`}
            onClick={() => updateSettings({ notificationsEnabled: settings.notificationsEnabled === false })}
          >
            <Bell size={15} />
            {settings.notificationsEnabled === false ? 'Enable' : 'Enabled'}
          </button>
          <button className="btn-danger" onClick={() => window.confirm('Delete all notification history?') && clearNotifications()} title="Delete all notification history">
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <div className="settings-grid" style={{ marginBottom: 24 }}>
        <div className="settings-card">
          <div className="settings-card-label">Unread</div>
          <div className="settings-card-value">{unreadCount}</div>
        </div>
        <div className="settings-card">
          <div className="settings-card-label">History</div>
          <div className="settings-card-value">{notifications.length}</div>
        </div>
        <div className="settings-card">
          <div className="settings-card-label">Next 7 Days</div>
          <div className="settings-card-value">{upcomingReminders.length}</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-title">Upcoming Reminders</div>
        <div className="notification-list">
          {upcomingReminders.map(item => {
            const Icon = typeIcon[item.type] || Bell
            return (
              <div key={item.id} className="notification-row">
                <div className={`notification-icon ${item.type}`}>
                  <Icon size={16} />
                </div>
                <div className="notification-body">
                  <div className="notification-title">{item.title}</div>
                  <div className="notification-message">{item.message}</div>
                </div>
                <div className="notification-date">{item.when.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</div>
              </div>
            )
          })}
          {upcomingReminders.length === 0 && (
            <div className="empty-state">
              <Inbox size={18} />
              No reminders scheduled for the next 7 days.
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-title">Notification History</div>
        <div className="notification-list">
          {notifications.map(notification => {
            const Icon = typeIcon[notification.type] || Bell
            return (
              <div key={notification.id} className={`notification-row ${notification.read ? 'read' : ''}`}>
                <div className={`notification-icon ${notification.type || 'system'}`}>
                  <Icon size={16} />
                </div>
                <div className="notification-body">
                  <div className="notification-title">{notification.title}</div>
                  <div className="notification-message">{notification.message}</div>
                </div>
                <div className="notification-actions">
                  <span className="notification-date">{notification.createdAt}</span>
                  {!notification.read && (
                    <button className="btn-icon" onClick={() => markNotificationRead(notification.id)} title="Mark read">
                      <Check size={14} />
                    </button>
                  )}
                  <button className="btn-danger" onClick={() => window.confirm('Delete this notification?') && deleteNotification(notification.id)} title="Delete notification">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )
          })}
          {notifications.length === 0 && (
            <div className="empty-state">
              <Inbox size={18} />
              Notification history is empty.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
