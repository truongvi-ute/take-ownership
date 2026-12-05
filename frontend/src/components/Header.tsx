import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../hooks/useCart'

export default function Header() {
  const { items } = useCart()
  const count = items.reduce((s, i) => s + i.quantity, 0)
  const { pathname } = useLocation()

  const link = (to: string, label: string, exact = false) => {
    const active = exact ? pathname === to : pathname.startsWith(to)
    return (
      <Link to={to} style={{
        fontSize: 'var(--t-13)', fontWeight: active ? 700 : 500,
        color: active ? 'var(--c-ink)' : 'var(--c-muted)',
        padding: 'var(--sp-4) 0',
        position: 'relative',
        transition: 'color .15s',
        whiteSpace: 'nowrap',
      }}>
        {label}
        {active && (
          <span style={{
            position: 'absolute', bottom: -1, left: 0, right: 0, height: 2,
            background: 'var(--c-green)', borderRadius: 'var(--r-full)',
          }} />
        )}
      </Link>
    )
  }

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 200,
      height: 56,
      background: 'rgba(238,243,245,.88)',
      backdropFilter: 'blur(16px) saturate(180%)',
      WebkitBackdropFilter: 'blur(16px) saturate(180%)',
      borderBottom: '1px solid rgba(7,59,76,.07)',
      display: 'flex', alignItems: 'center',
      padding: '0 var(--sp-24)',
      gap: 'var(--sp-24)',
    }}>
      {/* ── Logo ── */}
      <Link to="/" style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 'var(--sp-8)' }}>
        <div style={{
          width: 30, height: 30, borderRadius: 'var(--r-8)',
          background: 'linear-gradient(135deg, var(--c-green), var(--c-green-dk))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 15,
          boxShadow: '0 2px 10px rgba(6,214,160,.45)',
          flexShrink: 0,
        }}>♻️</div>
        <span style={{ fontWeight: 800, fontSize: 'var(--t-14)', letterSpacing: '-0.03em', color: 'var(--c-ink)' }}>
          Take<span style={{ color: 'var(--c-green)' }}>Own</span>
        </span>
      </Link>

      {/* ── Customer nav ── */}
      <nav style={{ display: 'flex', gap: 'var(--sp-20)', alignItems: 'center' }}>
        {link('/', 'Cửa hàng', true)}
        {link('/orders/lookup', 'Đơn hàng của tôi')}
      </nav>

      {/* ── Divider ── */}
      <div style={{ width: 1, height: 20, background: 'var(--c-mist)', flexShrink: 0 }} />

      {/* ── Admin nav ── */}
      <nav style={{ display: 'flex', gap: 'var(--sp-16)', alignItems: 'center' }}>
        <span style={{
          fontSize: 'var(--t-10)', fontWeight: 700, letterSpacing: '0.08em',
          textTransform: 'uppercase', color: 'var(--c-faint)',
        }}>Admin</span>
        {link('/admin', 'Tổng quan', true)}
        {link('/admin/products', 'Sản phẩm')}
        {link('/admin/orders', 'Đơn hàng')}
      </nav>

      {/* ── Spacer ── */}
      <div style={{ flex: 1 }} />

      {/* ── Cart ── */}
      <Link to="/cart" style={{
        display: 'flex', alignItems: 'center', gap: 'var(--sp-6)',
        height: 36,
        background: count > 0 ? 'var(--c-green)' : 'var(--c-surface)',
        color: count > 0 ? 'var(--c-ink)' : 'var(--c-muted)',
        border: count > 0 ? 'none' : '1.5px solid var(--c-mist)',
        borderRadius: 'var(--r-10)',
        padding: '0 var(--sp-16)',
        fontWeight: 700,
        fontSize: 'var(--t-13)',
        boxShadow: count > 0 ? 'var(--sh-green)' : 'var(--sh-xs)',
        transition: 'all .2s var(--ease-spring)',
        flexShrink: 0,
      }}>
        <span style={{ fontSize: 14 }}>🛒</span>
        <span>Giỏ hàng</span>
        {count > 0 && (
          <span style={{
            height: 18, minWidth: 18,
            background: 'var(--c-ink)', color: 'var(--c-green)',
            borderRadius: 'var(--r-full)',
            padding: '0 5px',
            fontSize: 'var(--t-10)', fontWeight: 800,
            fontFamily: "'JetBrains Mono', monospace",
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>{count}</span>
        )}
      </Link>
    </header>
  )
}
