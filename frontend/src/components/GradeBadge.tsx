const LABEL: Record<string, string> = { A: 'Như mới', B: 'Trầy nhẹ', C: 'Trầy rõ', Parts: 'Linh kiện' }

const STYLE: Record<string, { c: string; bg: string; bd: string }> = {
  A:     { c: 'var(--grade-A-c)', bg: 'var(--grade-A-bg)', bd: 'var(--grade-A-bd)' },
  B:     { c: 'var(--grade-B-c)', bg: 'var(--grade-B-bg)', bd: 'var(--grade-B-bd)' },
  C:     { c: 'var(--grade-C-c)', bg: 'var(--grade-C-bg)', bd: 'var(--grade-C-bd)' },
  Parts: { c: 'var(--grade-P-c)', bg: 'var(--grade-P-bg)', bd: 'var(--grade-P-bd)' },
}

export default function GradeBadge({ grade, size = 'sm' }: { grade: string; size?: 'sm' | 'md' }) {
  const s = STYLE[grade] ?? STYLE['C']
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: size === 'md' ? 5 : 4,
      background: s.bg,
      color: s.c,
      border: `1px solid ${s.bd}`,
      borderRadius: 'var(--rF)',
      padding: size === 'md' ? 'var(--s4) var(--s12)' : '2px var(--s8)',
      fontSize: size === 'md' ? 'var(--f13)' : 'var(--f11)',
      fontWeight: 600,
      letterSpacing: '0.02em',
      whiteSpace: 'nowrap',
    }}>
      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, letterSpacing: 0 }}>{grade}</span>
      <span style={{ opacity: .5, fontSize: size === 'md' ? 10 : 9 }}>·</span>
      <span>{LABEL[grade] ?? grade}</span>
    </span>
  )
}

export { LABEL as GRADE_LABEL_UI }
