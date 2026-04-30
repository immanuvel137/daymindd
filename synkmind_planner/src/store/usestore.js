import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { addDays, format } from 'date-fns'

const makeNotification = (notification) => ({
  ...notification,
  id: Date.now() + Math.floor(Math.random() * 1000),
  read: false,
  createdAt: format(new Date(), 'yyyy-MM-dd HH:mm'),
})

const addHistory = (state, notification, settingKey) => {
  if (state.settings?.notificationsEnabled === false) return state.notifications || []
  if (settingKey && state.settings?.[settingKey] === false) return state.notifications || []
  return [makeNotification(notification), ...(state.notifications || [])]
}

export const useStore = create(
  persist(
    (set) => ({
      // Theme
      theme: 'light',
      toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
      setTheme: (theme) => set({ theme }),

      // App Settings
      settings: {
        language: 'en',
        profileName: 'Immanuel Sundar',
        profileRole: '3D Artist',
        profilePicture: '',
        startView: 'dashboard',
        defaultCalendarView: 'week',
        defaultTaskStatus: 'backlog',
        accentColor: '#3b82f6',
        iconColor: '#3b82f6',
        fontFamily: 'Inter',
        notificationsEnabled: true,
        notificationSound: false,
        notifyTasks: true,
        notifyEvents: true,
        notifyNotes: true,
        notifyTimers: true,
        notifyUpdates: true,
        notifyDeletes: true,
        compactCards: false,
        autoArchiveDoneTasks: false,
      },
      updateSettings: (updates) => set((state) => ({
        settings: { ...state.settings, ...updates }
      })),

      // Notifications
      notifications: [
        {
          id: 1,
          title: 'Welcome to SynkMind',
          message: 'Your notification history will collect task, event, note, and reminder updates here.',
          type: 'system',
          read: false,
          createdAt: format(new Date(), 'yyyy-MM-dd HH:mm'),
        }
      ],
      addNotification: (notification) => set((state) => ({
        notifications: addHistory(state, notification),
      })),
      markNotificationRead: (id) => set((state) => ({
        notifications: (state.notifications || []).map(n => n.id === id ? { ...n, read: true } : n)
      })),
      deleteNotification: (id) => set((state) => ({
        notifications: (state.notifications || []).filter(n => n.id !== id)
      })),
      clearNotifications: () => set({ notifications: [] }),

      // Projects
      projects: [
        { id: 'brand', name: 'Brand System', color: '#10b981', icon: 'office-briefcase' },
        { id: 'strategy', name: 'Q4 Strategy', color: '#f59e0b', icon: 'symbols-flag-object' }
      ],
      selectedProjectId: '',
      setSelectedProject: (id) => set({ selectedProjectId: id }),
      addProject: (project) => set((state) => ({ projects: [...state.projects, { ...project, id: `proj-${Date.now()}` }] })),
      updateProject: (updated) => set((state) => ({
        projects: state.projects.map(p => p.id === updated.id ? updated : p)
      })),
      deleteProject: (id) => set((state) => ({
        projects: state.projects.filter(p => p.id !== id),
        tasks: state.tasks.filter(t => t.projectId !== id),
        events: state.events.filter(e => e.projectId !== id),
        notes: state.notes.filter(n => n.projectId !== id),
        selectedProjectId: state.selectedProjectId === id ? '' : state.selectedProjectId,
      })),

      // Teams / Spaces
      teams: [],
      addTeam: (team) => set((state) => ({
        teams: [...(state.teams || []), { ...team, id: `team-${Date.now()}`, modules: team.modules || [] }]
      })),
      updateTeam: (updated) => set((state) => ({
        teams: (state.teams || []).map(team => team.id === updated.id ? updated : team)
      })),
      deleteTeam: (id) => set((state) => ({
        teams: (state.teams || []).filter(team => team.id !== id)
      })),

      // Tasks
      tasks: [
        { id: 1, title: 'Review client feedback', date: format(new Date(), 'yyyy-MM-dd'), time: '09:00', projectId: 'brand', priority: 'high', status: 'urgent-important' },
        { id: 2, title: 'Brand guidelines v2', date: format(addDays(new Date(), 1), 'yyyy-MM-dd'), time: '14:00', projectId: 'brand', priority: 'medium', status: 'important-schedule' },
        { id: 3, title: 'Approve team expense logs', date: format(new Date(), 'yyyy-MM-dd'), time: '16:00', projectId: 'strategy', priority: 'low', status: 'urgent-delegate' }
      ],
      addTask: (task) => set((state) => {
        const id = Date.now()
        return {
          tasks: [...state.tasks, { ...task, id }],
          notifications: addHistory(state, {
            title: 'Task created',
            message: task.title || 'Untitled task',
            type: 'task',
          }, 'notifyTasks'),
        }
      }),
      updateTask: (updated) => set((state) => ({
        tasks: state.tasks.map(t => t.id === updated.id ? updated : t),
        notifications: addHistory(state, {
          title: updated.status === 'done' ? 'Task completed' : 'Task updated',
          message: updated.title || 'Untitled task',
          type: 'task',
        }, 'notifyUpdates')
      })),
      deleteTask: (id) => set((state) => {
        const task = state.tasks.find(t => t.id === id)
        return {
          tasks: state.tasks.filter(t => t.id !== id),
          notifications: addHistory(state, {
            title: 'Task deleted',
            message: task?.title || 'Task removed',
            type: 'task',
          }, 'notifyDeletes')
        }
      }),
      updateTaskStatus: (id, status) => set((state) => ({
        tasks: state.tasks.map(t => t.id === id ? { ...t, status } : t),
        notifications: addHistory(state, {
          title: status === 'done' ? 'Task completed' : 'Task status updated',
          message: state.tasks.find(t => t.id === id)?.title || 'Task',
          type: 'task',
        }, 'notifyTasks')
      })),

      // Calendar Events
      events: [
        { id: 1, title: 'Team Standup', date: format(new Date(), 'yyyy-MM-dd'), time: '09:00', duration: 60, color: 'blue' },
        { id: 2, title: 'Quick Sync', date: format(new Date(), 'yyyy-MM-dd'), time: '11:00', duration: 30, color: 'orange' }
      ],
      addEvent: (event) => set((state) => {
        const id = Date.now()
        return {
          events: [...state.events, { ...event, id }],
          notifications: addHistory(state, {
            title: 'Event created',
            message: `${event.title || 'Untitled event'} on ${event.date || 'scheduled date'}`,
            type: 'event',
          }, 'notifyEvents'),
        }
      }),
      updateEvent: (updated) => set((state) => ({
        events: state.events.map(e => e.id === updated.id ? updated : e),
        notifications: addHistory(state, {
          title: 'Event updated',
          message: updated.title || 'Untitled event',
          type: 'event',
        }, 'notifyUpdates')
      })),
      deleteEvent: (id) => set((state) => {
        const event = state.events.find(e => e.id === id)
        return {
          events: state.events.filter(e => e.id !== id),
          notifications: addHistory(state, {
            title: 'Event deleted',
            message: event?.title || 'Event removed',
            type: 'event',
          }, 'notifyDeletes')
        }
      }),

      // Notes
      notes: [
        { id: 1, title: 'Product Ideas Q4', content: 'Explore AI integration for automated sorting algorithms.', date: format(new Date(), 'yyyy-MM-dd'), projectId: 'brand', icon: 'school-book' }
      ],
      addNote: (note) => set((state) => {
        const id = Date.now()
        return {
          notes: [{ ...note, id, date: format(new Date(), 'yyyy-MM-dd') }, ...state.notes],
          notifications: addHistory(state, {
            title: note.reminderAt ? 'Note reminder set' : 'Note created',
            message: note.title || 'Untitled note',
            type: 'note',
          }, 'notifyNotes'),
        }
      }),
      updateNote: (updated) => set((state) => ({
        notes: state.notes.map(n => n.id === updated.id ? updated : n),
        notifications: addHistory(state, {
          title: updated.archived ? 'Note archived' : 'Note updated',
          message: updated.title || 'Untitled note',
          type: 'note',
        }, 'notifyUpdates')
      })),
      deleteNote: (id) => set((state) => {
        const note = state.notes.find(n => n.id === id)
        return {
          notes: state.notes.filter(n => n.id !== id),
          notifications: addHistory(state, {
            title: 'Note deleted',
            message: note?.title || 'Note removed',
            type: 'note',
          }, 'notifyDeletes')
        }
      }),

      // Timer History
      timerPresets: [
        { id: 'pomodoro', name: 'Focus', duration: 25 * 60, color: '#3b82f6' },
        { id: 'shortBreak', name: 'Short Break', duration: 5 * 60, color: '#10b981' },
        { id: 'longBreak', name: 'Long Break', duration: 15 * 60, color: '#8b5cf6' },
      ],
      addTimerPreset: (preset) => set((state) => ({
        timerPresets: [
          ...state.timerPresets,
          {
            ...preset,
            id: `timer-${Date.now()}`,
          },
        ],
      })),
      updateTimerPreset: (updated) => set((state) => ({
        timerPresets: state.timerPresets.map(p => p.id === updated.id ? updated : p)
      })),
      timerHistory: [],
      addTimerSession: (session) => set((state) => ({
        timerHistory: [{ ...session, id: Date.now(), date: format(new Date(), 'yyyy-MM-dd HH:mm') }, ...state.timerHistory],
        notifications: addHistory(state, {
          title: 'Timer completed',
          message: `${session.type || 'Focus'} finished`,
          type: 'timer',
        }, 'notifyTimers')
      }))
    }),
    { name: 'synkmind-storage-v2' }
  )
)
