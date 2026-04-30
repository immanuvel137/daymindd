import { useMemo, useState } from 'react'
import { X, Search } from 'lucide-react'
import { ICON_CATEGORIES, ICON_REGISTRY } from '../data/iconRegistry'
import { TaskIcon } from './TaskIcon'

export function IconPicker({ value, color = 'var(--brand-primary)', onSelect, onClose }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')

  const icons = useMemo(() => ICON_REGISTRY.filter(icon => {
    const matchesCategory = category === 'All' || icon.category === category
    const text = `${icon.label} ${icon.category} ${icon.source}`.toLowerCase()
    return matchesCategory && text.includes(query.toLowerCase())
  }), [category, query])

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="icon-picker-modal" onClick={event => event.stopPropagation()}>
        <div className="icon-picker-head">
          <div>
            <div className="modal-title">Color & Icon</div>
            <div className="page-subtitle">Tabler-style SVG icons with Iconify fallback registry</div>
          </div>
          <button className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="icon-search">
          <Search size={17} />
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search icons" autoFocus />
        </div>

        <div className="icon-category-tabs">
          <button className={category === 'All' ? 'active' : ''} onClick={() => setCategory('All')}>All</button>
          {Object.keys(ICON_CATEGORIES).map(name => (
            <button key={name} className={category === name ? 'active' : ''} onClick={() => setCategory(name)}>{name}</button>
          ))}
        </div>

        <div className="icon-grid">
          {icons.map(icon => (
            <button
              key={icon.id}
              className={value === icon.id ? 'active' : ''}
              onClick={() => { onSelect(icon.id); onClose() }}
              title={`${icon.label} (${icon.category})`}
            >
              <TaskIcon id={icon.id} color={color} size={20} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
