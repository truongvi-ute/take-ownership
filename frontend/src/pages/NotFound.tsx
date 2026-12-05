import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div style={{
      minHeight: 'calc(100vh - 56px)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: 24, textAlign: 'center',
      background: 'var(--bg)',
    }}>
      {/* Large 404 */}
      <div style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontWeight: 900, fontSize: 'clamp(72px, 15vw, 120px)',
        letterSpacing: '-.06em', lineHeight: 1,
        color: 'var(--line)', marginBottom: 24,
        userSelect: 'none',
      }}>404</div>

      <h1 style={{ fontWeight: 800, fontSize: 22, letterSpacing: '-.02em', color: 'var(--ink)', marginBottom: 8 }}>
        Không tìm thấy trang
      </h1>
      <p style={{ fontSize: 14, color: 'var(--ink2)', maxWidth: 320, lineHeight: 1.65, marginBottom: 32 }}>
        Trang bạn tìm không tồn tại hoặc đã bị di chuyển.
      </p>

      <Link to="/" style={{
        height: 42, padding: '0 24px', borderRadius: 10,
        background: 'var(--green)', color: 'var(--ink)',
        fontWeight: 700, fontSize: 14,
        display: 'inline-flex', alignItems: 'center', gap: 8,
        boxShadow: 'var(--z-green)',
        textDecoration: 'none',
      }}>← Về trang chủ</Link>
    </div>
  )
}
