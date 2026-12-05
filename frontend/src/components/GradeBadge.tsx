import { GRADE_LABEL, GRADE_COLOR } from '../api'

export default function GradeBadge({ grade }: { grade: string }) {
  return (
    <span style={{
      background: GRADE_COLOR[grade] ?? '#ccc',
      color: '#073B4C',
      borderRadius: 4,
      padding: '2px 8px',
      fontSize: '0.75rem',
      fontWeight: 700,
      fontFamily: 'JetBrains Mono, monospace',
    }}>
      {grade} — {GRADE_LABEL[grade]}
    </span>
  )
}
