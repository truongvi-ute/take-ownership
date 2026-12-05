import { GRADE_LABEL, GRADE_COLOR } from '../api'

const GRADE_ICON: Record<string, string> = {
  A: '✦', B: '◈', C: '◇', Parts: '⚙',
}

export default function GradeBadge({ grade, size = 'sm' }: { grade: string; size?: 'sm' | 'md' }) {
  const color = GRADE_COLOR[grade] ?? '#ccc'
  const icon = GRADE_ICON[grade] ?? '·'

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: size === 'md' ? 5 : 4,
      background: color + '1A',          /* 10% opacity tint */
      color: color === '#06D6A0' ? '#059669' : color === '#FFC145' ? '#9a6f00' : color === '#F78C6B' ? '#c05200' : '#c0314f',
      border: `1.5px solid ${color}44`,
      borderRadius: 'var(--r-full)',
      padding: size === 'md' ? '4px 12px' : '3px 9px',
      fontSize: size === 'md' ? 'var(--t-13)' : 'var(--t-11)',
      fontWeight: 700,
      fontFamily: "'JetBrains Mono', monospace",
      letterSpacing: '0.03em',
      backdropFilter: 'blur(4px)',
      whiteSpace: 'nowrap',
    }}>
      <span style={{ fontSize: size === 'md' ? 10 : 9, lineHeight: 1 }}>{icon}</span>
      {grade} · {GRADE_LABEL[grade]}
    </span>
  )
}
