import { useRef, useState } from 'react'
import { useStore } from '../store/useStore'
import {
  Plus,
  Trash2,
  Edit2,
  Bold,
  Italic,
  Underline,
  ListChecks,
  Archive,
  ArchiveRestore,
  Bell,
  Eraser,
  Tag,
  Pin,
  PinOff,
  Copy,
  CheckSquare,
  Square,
  X,
  Search,
  AlignLeft,
  AlignCenter,
  AlignRight,
  List,
  ListOrdered,
  Highlighter,
  Type,
  Link,
  MapPin,
  Paperclip,
  Grid3X3,
} from 'lucide-react'
import { IconPicker } from '../components/IconPicker'
import { TaskIcon } from '../components/TaskIcon'

const EMPTY_NOTE = {
  title: '',
  content: '',
  htmlContent: '',
  checklist: false,
  background: 'var(--bg-secondary)',
  label: '',
  reminderAt: '',
  archived: false,
  pinned: false,
  projectId: '',
  icon: 'school-book',
  attachmentName: '',
  location: '',
  linkUrl: '',
}

const BACKGROUNDS = [
  { name: 'Default', value: 'var(--bg-secondary)' },
  { name: 'Blue', value: 'rgba(59,130,246,0.08)' },
  { name: 'Green', value: 'rgba(16,185,129,0.08)' },
  { name: 'Amber', value: 'rgba(245,158,11,0.10)' },
  { name: 'Violet', value: 'rgba(139,92,246,0.09)' },
  { name: 'Rose', value: 'rgba(236,72,153,0.09)' },
]

const LABELS = ['Work', 'Personal', 'Ideas', 'Urgent', 'Reference']
const NOTE_FONTS = ['Inter', 'Roboto', 'Poppins', 'Montserrat', 'Lato', 'Nunito', 'Merriweather', 'Source Sans 3']
const TEXT_COLORS = ['#0f172a', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6']
const HIGHLIGHTS = ['transparent', '#fef3c7', '#dbeafe', '#dcfce7', '#fce7f3', '#ede9fe']

const escapeHtml = (value = '') => value
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('\n', '<br>')

const toPlainText = (html = '') => html
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<[^>]*>/g, '')
  .replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')

const normalizeNote = (note) => ({
  ...EMPTY_NOTE,
  ...note,
  title: note.title || '',
  content: note.content || toPlainText(note.htmlContent || ''),
  htmlContent: note.htmlContent || escapeHtml(note.content || ''),
})

const formatReminder = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

function ToolButton({ active, title, onClick, children }) {
  return (
    <button type="button" className={`note-tool-btn ${active ? 'active' : ''}`} onMouseDown={event => event.preventDefault()} onClick={onClick} title={title}>
      {children}
    </button>
  )
}

function NoteBody({ note }) {
  const lines = toPlainText(note.htmlContent).split('\n').filter(line => line.trim())

  if (note.checklist && lines.length > 0) {
    return (
      <div className="note-checklist-preview">
        {lines.slice(0, 7).map((line, index) => (
          <div key={`${line}-${index}`} className="note-checklist-row">
            <span className="note-checkbox" />
            <span>{line}</span>
          </div>
        ))}
      </div>
    )
  }

  return <div className="note-card-content" dangerouslySetInnerHTML={{ __html: note.htmlContent }} />
}

export function NotesView() {
  const { notes, addNote, updateNote, deleteNote, projects, selectedProjectId } = useStore()
  const editorRef = useRef(null)
  const [isExpanded, setIsExpanded] = useState(false)
  const [formData, setFormData] = useState(EMPTY_NOTE)
  const [editingNote, setEditingNote] = useState(null)
  const [showArchived, setShowArchived] = useState(false)
  const [selectionMode, setSelectionMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState([])
  const [query, setQuery] = useState('')
  const [viewMode, setViewMode] = useState('grid')
  const [showIconPicker, setShowIconPicker] = useState(false)

  const normalizedNotes = notes.map(normalizeNote)
  const visibleNotes = normalizedNotes
    .filter(note => Boolean(note.archived) === showArchived)
    .filter(note => !selectedProjectId || note.projectId === selectedProjectId)
    .filter(note => `${note.title} ${note.content} ${note.label}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)))

  const updateField = (field, value) => setFormData(current => ({ ...current, [field]: value }))

  const syncEditor = () => {
    const htmlContent = editorRef.current?.innerHTML || ''
    setFormData(current => ({ ...current, htmlContent, content: toPlainText(htmlContent) }))
  }

  const runCommand = (command, value = null) => {
    editorRef.current?.focus()
    document.execCommand(command, false, value)
    syncEditor()
  }

  const applyTextStyle = (style) => {
    const block = style === 'h1' ? 'H1' : style === 'h2' ? 'H2' : 'P'
    runCommand('formatBlock', block)
  }

  const insertCheckbox = () => {
    runCommand('insertHTML', '<div class="note-task-line"><input type="checkbox"> <span>Checklist item</span></div>')
  }

  const insertLink = () => {
    const url = formData.linkUrl || window.prompt('Paste link URL')
    if (!url) return
    runCommand('createLink', url)
  }

  const clearFormatting = () => {
    runCommand('removeFormat')
    runCommand('formatBlock', 'P')
  }

  const resetForm = () => {
    setEditingNote(null)
    setFormData(EMPTY_NOTE)
    setIsExpanded(false)
  }

  const handleSave = () => {
    const htmlContent = editorRef.current?.innerHTML || formData.htmlContent
    const content = toPlainText(htmlContent)
    if (!formData.title.trim() && !content.trim()) return

    const notePayload = {
      ...formData,
      title: formData.title.trim() || 'Untitled',
      htmlContent,
      content,
      label: formData.label.trim(),
    }

    if (editingNote) updateNote({ ...editingNote, ...notePayload })
    else addNote(notePayload)
    resetForm()
  }

  const openEdit = (note) => {
    if (selectionMode) {
      toggleSelect(note.id)
      return
    }
    setEditingNote(note)
    setFormData(normalizeNote(note))
    setIsExpanded(true)
  }

  const toggleSelect = (id) => {
    setSelectedIds(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])
  }

  const selectedNotes = normalizedNotes.filter(note => selectedIds.includes(note.id))

  const copySelected = async () => {
    const text = selectedNotes.map(note => `${note.title}\n${toPlainText(note.htmlContent)}`).join('\n\n')
    if (!text.trim()) return
    await navigator.clipboard.writeText(text)
  }

  const deleteSelected = () => {
    if (!window.confirm(`Delete ${selectedIds.length} selected note${selectedIds.length === 1 ? '' : 's'}?`)) return
    selectedIds.forEach(id => deleteNote(id))
    setSelectedIds([])
    setSelectionMode(false)
  }

  const archiveSelected = (archived) => {
    selectedNotes.forEach(note => updateNote({ ...note, archived }))
    setSelectedIds([])
    setSelectionMode(false)
  }

  return (
    <div style={{ maxWidth: 980, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <div className="page-title">Notes</div>
          <div className="page-subtitle">Pinned notes, selection tools, rich formatting, labels, reminders, and archive</div>
        </div>
        <div className="notes-header-actions">
          <div className="notes-search">
            <Search size={15} />
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search notes" />
          </div>
          <div className="segmented-control small">
            {[
              ['grid', Grid3X3],
              ['board', LayoutIcon],
              ['list', List],
            ].map(([mode, Icon]) => (
              <button key={mode} className={viewMode === mode ? 'active' : ''} onClick={() => setViewMode(mode)} title={`${mode} view`}><Icon size={14} /></button>
            ))}
          </div>
          <button className={`btn-secondary ${selectionMode ? 'active' : ''}`} onClick={() => { setSelectionMode(current => !current); setSelectedIds([]) }}>
            {selectionMode ? <CheckSquare size={15} /> : <Square size={15} />}
            Select
          </button>
          <button className="btn-secondary" onClick={() => setShowArchived(current => !current)}>
            {showArchived ? <ArchiveRestore size={15} /> : <Archive size={15} />}
            {showArchived ? 'Active Notes' : 'Archive'}
          </button>
        </div>
      </div>

      {selectionMode && (
        <div className="selection-bar">
          <strong>{selectedIds.length} selected</strong>
          <button className="btn-secondary" onClick={copySelected} disabled={selectedIds.length === 0}><Copy size={14} /> Copy</button>
          <button className="btn-secondary" onClick={() => archiveSelected(!showArchived)} disabled={selectedIds.length === 0}>
            {showArchived ? <ArchiveRestore size={14} /> : <Archive size={14} />}
            {showArchived ? 'Unarchive' : 'Archive'}
          </button>
          <button className="btn-danger" onClick={deleteSelected} disabled={selectedIds.length === 0}><Trash2 size={14} /> Delete</button>
          <button className="btn-icon" onClick={() => { setSelectionMode(false); setSelectedIds([]) }}><X size={14} /></button>
        </div>
      )}

      <div className="note-editor" style={{ background: formData.background, padding: isExpanded ? '16px 20px' : '0' }}>
        {isExpanded && (
          <>
            <input type="text" placeholder="Title" value={formData.title} onChange={event => updateField('title', event.target.value)} className="note-title-input" />
            <div className="note-toolbar">
              <select className="form-select note-style-select" defaultValue="normal" onChange={event => applyTextStyle(event.target.value)} title="Text style">
                <option value="normal">Normal</option>
                <option value="h1">Heading 1</option>
                <option value="h2">Heading 2</option>
              </select>
              <ToolButton title="Bold" onClick={() => runCommand('bold')}><Bold size={15} /></ToolButton>
              <ToolButton title="Italic" onClick={() => runCommand('italic')}><Italic size={15} /></ToolButton>
              <ToolButton title="Underline" onClick={() => runCommand('underline')}><Underline size={15} /></ToolButton>
              <ToolButton title="Checkboxes" onClick={insertCheckbox}><ListChecks size={15} /></ToolButton>
              <ToolButton title="Bullets" onClick={() => runCommand('insertUnorderedList')}><List size={15} /></ToolButton>
              <ToolButton title="Numbering" onClick={() => runCommand('insertOrderedList')}><ListOrdered size={15} /></ToolButton>
              <ToolButton title="Align left" onClick={() => runCommand('justifyLeft')}><AlignLeft size={15} /></ToolButton>
              <ToolButton title="Align center" onClick={() => runCommand('justifyCenter')}><AlignCenter size={15} /></ToolButton>
              <ToolButton title="Align right" onClick={() => runCommand('justifyRight')}><AlignRight size={15} /></ToolButton>
              <ToolButton title="Clear formatting" onClick={clearFormatting}><Eraser size={15} /></ToolButton>
              <ToolButton active={formData.pinned} title="Pin note" onClick={() => updateField('pinned', !formData.pinned)}>{formData.pinned ? <PinOff size={15} /> : <Pin size={15} />}</ToolButton>
              <select className="form-select note-style-select" onChange={event => runCommand('fontName', event.target.value)} title="Font">
                <option>Font</option>
                {NOTE_FONTS.map(font => <option key={font} value={font}>{font}</option>)}
              </select>
              <select className="form-select note-mini-select" onChange={event => runCommand('foreColor', event.target.value)} title="Font color">
                <option value="">Color</option>
                {TEXT_COLORS.map(color => <option key={color} value={color}>{color}</option>)}
              </select>
              <select className="form-select note-mini-select" onChange={event => runCommand('hiliteColor', event.target.value)} title="Highlight">
                <option value="">Highlight</option>
                {HIGHLIGHTS.map(color => <option key={color} value={color}>{color === 'transparent' ? 'None' : color}</option>)}
              </select>
              <ToolButton title="Apply link" onClick={insertLink}><Link size={15} /></ToolButton>
            </div>
          </>
        )}

        {!isExpanded ? (
          <button className="note-collapsed-input" onClick={() => setIsExpanded(true)}>Take a note...</button>
        ) : (
          <div
            ref={editorRef}
            className="note-rich-editor"
            contentEditable
            suppressContentEditableWarning
            onInput={syncEditor}
            data-placeholder={formData.checklist ? 'Add checklist items, one per line...' : 'Take a note...'}
            dangerouslySetInnerHTML={{ __html: formData.htmlContent }}
          />
        )}

        {isExpanded && (
          <>
            <div className="note-options-grid">
              <div>
                <label className="form-label">Badge Icon</label>
                <button className="icon-field-btn" onClick={() => setShowIconPicker(true)}>
                  <TaskIcon id={formData.icon} color="var(--brand-primary)" />
                </button>
              </div>
              <div>
                <label className="form-label">Project</label>
                <select className="form-select" value={formData.projectId} onChange={event => updateField('projectId', event.target.value)}>
                  <option value="">No project</option>
                  {projects.map(project => <option key={project.id} value={project.id}>{project.name}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Background</label>
                <div className="note-swatch-row">
                  {BACKGROUNDS.map(background => (
                    <button key={background.value} type="button" title={background.name} className={`note-swatch ${formData.background === background.value ? 'active' : ''}`} style={{ background: background.value }} onClick={() => updateField('background', background.value)} />
                  ))}
                </div>
              </div>

              <div>
                <label className="form-label">Label</label>
                <div className="note-label-row">
                  <select className="form-select" value={LABELS.includes(formData.label) ? formData.label : ''} onChange={event => updateField('label', event.target.value)}>
                    <option value="">No label</option>
                    {LABELS.map(label => <option key={label} value={label}>{label}</option>)}
                  </select>
                  <input className="form-input" value={LABELS.includes(formData.label) ? '' : formData.label} onChange={event => updateField('label', event.target.value)} placeholder="Custom" />
                </div>
              </div>

              <div>
                <label className="form-label">Remind Me</label>
                <input className="form-input" type="datetime-local" value={formData.reminderAt} onChange={event => updateField('reminderAt', event.target.value)} />
              </div>
              <div>
                <label className="form-label">Attachment</label>
                <input className="form-input" value={formData.attachmentName} onChange={event => updateField('attachmentName', event.target.value)} placeholder="File name or reference" />
              </div>
              <div>
                <label className="form-label">Location</label>
                <input className="form-input" value={formData.location} onChange={event => updateField('location', event.target.value)} placeholder="Place" />
              </div>
              <div>
                <label className="form-label">Link</label>
                <input className="form-input" value={formData.linkUrl} onChange={event => updateField('linkUrl', event.target.value)} placeholder="https://..." />
              </div>
            </div>

            <div className="note-editor-footer">
              <button className="btn-ghost" onClick={() => updateField('archived', !formData.archived)}>
                {formData.archived ? <ArchiveRestore size={15} /> : <Archive size={15} />}
                {formData.archived ? 'Unarchive on Save' : 'Archive on Save'}
              </button>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-ghost" onClick={resetForm}>Cancel</button>
                <button className="btn-primary" onClick={handleSave}><Plus size={15} />{editingNote ? 'Update' : 'Save'}</button>
              </div>
            </div>
          </>
        )}
      </div>

      <div className={`notes-grid notes-${viewMode}`}>
        {visibleNotes.map(note => (
          <div key={note.id} className={`note-card ${selectedIds.includes(note.id) ? 'selected' : ''}`} style={{ background: note.background }} onClick={() => openEdit(note)}>
            <div className="note-card-top">
              {selectionMode && <span className="note-select-indicator">{selectedIds.includes(note.id) ? <CheckSquare size={15} /> : <Square size={15} />}</span>}
              {note.pinned && <Pin size={14} />}
            </div>
            <div className="note-card-title"><TaskIcon id={note.icon || 'school-book'} color="var(--brand-primary)" size={15} />{note.title}</div>
            <NoteBody note={note} />
            <div className="note-meta-row">
              {note.label && <span className="note-pill"><Tag size={10} />{note.label}</span>}
              {note.reminderAt && <span className="note-pill"><Bell size={10} />{formatReminder(note.reminderAt)}</span>}
              {note.attachmentName && <span className="note-pill"><Paperclip size={10} />{note.attachmentName}</span>}
              {note.location && <span className="note-pill"><MapPin size={10} />{note.location}</span>}
              {note.linkUrl && <a className="note-pill link" href={note.linkUrl} target="_blank" rel="noreferrer" onClick={event => event.stopPropagation()}><Link size={10} />Link</a>}
            </div>
            <div className="note-card-footer">
              <span>{note.date}</span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button className="btn-icon" onClick={event => { event.stopPropagation(); updateNote({ ...note, pinned: !note.pinned }) }} title={note.pinned ? 'Unpin note' : 'Pin note'}>
                  {note.pinned ? <PinOff size={13} /> : <Pin size={13} />}
                </button>
                <button className="btn-icon" onClick={async event => { event.stopPropagation(); await navigator.clipboard.writeText(`${note.title}\n${toPlainText(note.htmlContent)}`) }} title="Copy note"><Copy size={13} /></button>
                <button className="btn-icon" onClick={event => { event.stopPropagation(); openEdit(note) }} title="Edit note"><Edit2 size={13} /></button>
                <button className="btn-icon" onClick={event => { event.stopPropagation(); updateNote({ ...note, archived: !note.archived }) }} title={note.archived ? 'Unarchive note' : 'Archive note'}>
                  {note.archived ? <ArchiveRestore size={13} /> : <Archive size={13} />}
                </button>
                <button className="btn-danger" onClick={event => { event.stopPropagation(); if (window.confirm('Delete this note?')) deleteNote(note.id) }} title="Delete note"><Trash2 size={13} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {visibleNotes.length === 0 && (
        <div className="notes-empty">{showArchived ? 'No archived notes yet.' : 'No notes yet. Click "Take a note..." above to get started.'}</div>
      )}
      {showIconPicker && (
        <IconPicker
          value={formData.icon}
          color="var(--brand-primary)"
          onSelect={icon => updateField('icon', icon)}
          onClose={() => setShowIconPicker(false)}
        />
      )}
    </div>
  )
}

function LayoutIcon(props) {
  return <Grid3X3 {...props} />
}
