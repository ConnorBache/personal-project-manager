import {
  Calendar, CalendarDays, CalendarRange, ChartNoAxesCombined, Folder,
  Layers3, LayoutPanelTop, Sun,
} from 'lucide-react'
import { TERM_LABELS } from '../utils/labels.js'

const boardIcons = {
  daily: Sun,
  weekly: CalendarRange,
  monthly: CalendarDays,
  long_term: Calendar,
}

const workspace = [
  { pane: 'categories', label: 'Categories', Icon: Folder },
  { pane: 'report', label: 'Progress report', Icon: ChartNoAxesCombined },
]

export function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark"><Layers3 size={20} strokeWidth={2.25} aria-hidden="true" /></span>
      <span>PPM</span>
    </div>
  )
}

export default function Navigation({ term, pane, onBoard, onPane }) {
  return (
    <div className="navigation">
      <div className="navigation-brand"><Brand /></div>
      <nav className="nav-groups" aria-label="Workspace">
        <div className="nav-group">
          <div className="nav-label"><LayoutPanelTop size={14} aria-hidden="true" /> Boards</div>
          {Object.entries(TERM_LABELS).map(([value, label]) => {
            const Icon = boardIcons[value]
            const active = pane === 'board' && term === value
            return (
              <button
                key={value}
                type="button"
                className="nav-link"
                aria-current={active ? 'page' : undefined}
                onClick={() => onBoard(value)}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{label}</span>
              </button>
            )
          })}
        </div>
        <div className="nav-group workspace-links">
          {workspace.map(({ pane: value, label, Icon }) => (
            <button
              key={value}
              type="button"
              className="nav-link"
              aria-current={pane === value ? 'page' : undefined}
              onClick={() => onPane(value)}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
