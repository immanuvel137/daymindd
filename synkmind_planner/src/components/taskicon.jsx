import { getIconById } from '../data/iconRegistry'

const common = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

function Shape({ shape }) {
  switch (shape) {
    case 'square': return <rect x="5" y="5" width="14" height="14" rx="3" {...common} />
    case 'diamond': return <path d="M12 3l9 9-9 9-9-9 9-9z" {...common} />
    case 'badge': return <><circle cx="12" cy="8" r="4" {...common} /><path d="M8.5 11.5 7 21l5-3 5 3-1.5-9.5" {...common} /></>
    case 'bolt': return <path d="M13 2 4 14h7l-1 8 10-13h-7l0-7z" {...common} />
    case 'drop': return <path d="M12 3s6 6.2 6 11a6 6 0 0 1-12 0c0-4.8 6-11 6-11z" {...common} />
    case 'pin': return <><path d="M12 21s6-5.2 6-11a6 6 0 0 0-12 0c0 5.8 6 11 6 11z" {...common} /><circle cx="12" cy="10" r="2" {...common} /></>
    case 'flag': return <><path d="M5 21V4" {...common} /><path d="M5 4h12l-2 4 2 4H5" {...common} /></>
    case 'star': return <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2 7.5 14 3 9.6l6.2-.9L12 3z" {...common} />
    case 'heart': return <path d="M12 20s-8-4.7-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.3-8 11-8 11z" {...common} />
    case 'book': return <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5z" {...common} /><path d="M8 7h8M8 11h8" {...common} /></>
    case 'tool': return <><path d="M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5l-3 3-3-3 3-3z" {...common} /></>
    case 'screen': return <><rect x="3" y="4" width="18" height="13" rx="2" {...common} /><path d="M8 21h8M12 17v4" {...common} /></>
    case 'food': return <><path d="M7 3v8M4 3v8M10 3v8M4 11h6M7 11v10" {...common} /><path d="M17 3v18M14 3c0 5 6 5 6 0" {...common} /></>
    case 'person': return <><circle cx="12" cy="7" r="4" {...common} /><path d="M5 21a7 7 0 0 1 14 0" {...common} /></>
    case 'leaf': return <><path d="M5 19c8 0 14-6 14-14-8 0-14 6-14 14z" {...common} /><path d="M5 19 19 5" {...common} /></>
    default: return <circle cx="12" cy="12" r="8" {...common} />
  }
}

export function TaskIcon({ id, size = 18, color = 'currentColor', title }) {
  const icon = getIconById(id)
  return (
    <svg className="task-svg-icon" width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={title || icon.label} style={{ color }}>
      <Shape shape={icon.shape} />
    </svg>
  )
}
