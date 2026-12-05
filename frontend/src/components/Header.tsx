import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../hooks/useCart'

/* One active underline, no other accent usage */
export default function Header() {
  const { items } = useCart()
  const count = items.reduce((s, i) => s + i.quantity, 0)
  const { pathname } = useLocation()

  const NavLink = ({ to, label, exact = false }: { to: string; label: string; exact?: boolean }) => {
    const active = exact ? pathname === to : pathname.startsWith(to)
    return (
      <Link to={to} style={{
        fontSize: 'var(--f13)', fontWeight: active ? 600 : 400,
        color: active ? 'var(--ink)' : 'var(--ink2)',
        padding: 'var(--s4) 0',
        position: 'relative',
        transition: `color var(--fast)`,
        whiteSpace: 'nowrap',
        letterSpacing: active ? '-0.01em' : '0',
      }}>
        {label}
        {/* Active underline — only accent usage in header */}
        <span style={{
          position: 'absolute', bottom: -1, left: 0, right: 0, height: 2,
          background: active ? 'var(--green)' : 'transparent',
          borderRadius: 'var(--rF)',
          transition: `background var(--fast)`,
        }} />
      </Link>
    )
  }

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 200,
      height: 56,
      /* Glass surface */
      background: 'rgba(242,246,248,.92)',
      backdropFilter: 'blur(20px) saturate(160%)',
      WebkitBackdropFilter: 'blur(20px) saturate(160%)',
      /* Single hairline bottom */
      borderBottom: '1px solid var(--line)',
      display: 'flex', alignItems: 'center',
      padding: '0 var(--s24)',
      gap: 0,
    }}>

      {/* Logo — left anchor */}
      <Link to="/" style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 'var(--s8)', marginRight: 'var(--s32)' }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <rect width="24" height="24" rx="6" fill="var(--green)"/>
          <path d="M7 14.5C7 14.5 8.5 11 12 11C15.5 11 17 14.5 17 14.5" stroke="#0A2E3A" strokeWidth="1.8" strokeLinecap="round"/>
          <path d="M9.5 11C9.5 9.07 10.57 7.5 12 7.5C13.43 7.5 14.5 9.07 14.5 11" stroke="#0A2E3A" strokeWidth="1.8" strokeLinecap="round"/>
        </svg>
        <span style={{ fontWeight: 800, fontSize: 'var(--f14)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
          TakeOwn
        </span>
      </Link>

      {/* Store nav */}
      <nav style={{ display: 'flex', gap: 'var(--s24)', alignItems: 'center' }}>
        <NavLink to="/" label="Cửa hàng" exact />
        <NavLink to="/orders/lookup" label="Đơn của tôi" />
      </nav>

      {/* Divider */}
      <div style={{ width: 1, height: 18, background: 'var(--line)', margin: '0 var(--s24)', flexShrink: 0 }} />

      {/* Admin nav — visually lighter */}
      <nav style={{ display: 'flex', gap: 'var(--s16)', alignItems: 'center' }}>
        <span style={{ fontSize: 'var(--f11)', fontWeight: 700, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '0.07em', flexShrink: 0 }}>
          Admin
        </span>
        <NavLink to="/admin" label="Tổng quan" exact />
        <NavLink to="/admin/products" label="Sản phẩm" />
        <NavLink to="/admin/orders" label="Đơn hàng" />
      </nav>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Cart — THE single CTA in header */}
      <Link to="/cart" style={{
        display: 'inline-flex', alignItems: 'center', gap: 'var(--s6)',
        height: 34,
        background: count > 0 ? 'var(--green)' : 'transparent',
        color: count > 0 ? 'var(--ink)' : 'var(--ink2)',
        border: count > 0 ? 'none' : '1px solid var(--line)',
        borderRadius: 'var(--r8)',
        padding: '0 var(--s14)',
        fontWeight: 600,
        fontSize: 'var(--f13)',
        boxShadow: count > 0 ? 'var(--z-green)' : 'none',
        transition: `all var(--mid) var(--spring)`,
        flexShrink: 0,
      }}>
        {/* Cart icon */}
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M1 1h1.8l1.4 6.5h6.5l1.1-4.5H4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="6.5" cy="11.5" r="1" fill="currentColor"/>
          <circle cx="10.5" cy="11.5" r="1" fill="currentColor"/>
        </svg>
        <span>Giỏ hàng</span>
        {count > 0 && (
          <span style={{
            height: 16, minWidth: 16,
            background: 'rgba(10,46,58,.85)', color: 'var(--green)',
            borderRadius: 'var(--rF)', padding: '0 4px',
            fontSize: 'var(--f10)', fontWeight: 800,
            fontFamily: "'JetBrains Mono', monospace",
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            animation: 'pop .3s var(--spring)',
          }}>{count}</span>
        )}
      </Link>
    </header>
  )
}
