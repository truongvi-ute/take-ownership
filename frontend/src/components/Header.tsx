import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../hooks/useCart'

export default function Header() {
  const { items } = useCart()
  const count = items.reduce((s, i) => s + i.quantity, 0)
  const { pathname } = useLocation()
  const isAdmin = pathname.startsWith('/admin')

  const navLink = (to: string, label: string, exact = false) => {
    const active = exact ? pathname === to : pathname === to || pathname.startsWith(to + '/')
    return (
      <Link to={to} style={{
        color: active ? 'var(--brand-primary)' : '#5a7a85',
        fontWeight: active ? 700 : 500,
        fontSize: '0.88rem',
        padding: '4px 2px',
        borderBottom: active ? '2px solid var(--brand-primary)' : '2px solid transparent',
        transition: 'color 0.15s, border-color 0.15s',
        whiteSpace: 'nowrap',
        letterSpacing: '-0.01em',
      }}
        onMouseEnter={e => { if (!active) (e.currentTarget as HTMLAnchorElement).style.color = 'var(--brand-ink)' }}
        onMouseLeave={e => { if (!active) (e.currentTarget as HTMLAnchorElement).style.color = '#5a7a85' }}
      >{label}</Link>
    )
  }

  return (
    <header style={{
      background: 'rgba(255,255,255,0.92)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      padding: '0 28px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      height: 60,
      boxShadow: '0 1px 0 rgba(7,59,76,.08), 0 4px 24px rgba(7,59,76,.04)',
      position: 'sticky', top: 0, zIndex: 200,
      gap: 24,
    }}>
      {/* Logo */}
      <Link to="/" style={{ flexShrink: 0, textDecoration: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 9,
            background: 'linear-gradient(135deg, #06D6A0, #00a87e)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16,
            boxShadow: '0 4px 12px rgba(6,214,160,.4)',
          }}>♻️</div>
          <span style={{
            fontWeight: 900, fontSize: '1rem', color: 'var(--brand-ink)',
            letterSpacing: '-0.03em',
          }}>Take<span style={{ color: 'var(--brand-primary)' }}>Own</span></span>
        </div>
      </Link>

      {/* Store nav */}
      <nav style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
        {navLink('/', 'Cửa hàng', true)}
        {navLink('/orders/lookup', 'Đơn của tôi')}
      </nav>

      {/* Admin nav */}
      <nav style={{ display: 'flex', gap: 16, alignItems: 'center', marginLeft: 'auto' }}>
        <span style={{
          fontSize: '0.72rem', fontWeight: 700, color: '#5a7a85',
          textTransform: 'uppercase', letterSpacing: '0.08em',
          background: '#f0f4f5', borderRadius: 6, padding: '2px 8px',
        }}>Admin</span>
        {navLink('/admin', 'Tổng quan', true)}
        {navLink('/admin/products', 'Sản phẩm')}
        {navLink('/admin/orders', 'Đơn hàng')}
      </nav>

      {/* Cart button */}
      <Link to="/cart" style={{
        display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0,
        background: count > 0
          ? 'linear-gradient(135deg, #06D6A0, #00c48c)'
          : '#f0f4f5',
        color: count > 0 ? 'var(--brand-ink)' : '#5a7a85',
        borderRadius: 10, padding: '7px 16px', fontWeight: 700, fontSize: '0.88rem',
        boxShadow: count > 0 ? '0 4px 14px rgba(6,214,160,.4)' : 'none',
        transition: 'all .2s cubic-bezier(.34,1.56,.64,1)',
        textDecoration: 'none',
        border: count > 0 ? 'none' : '1.5px solid #e0e9ec',
      }}>
        <span>🛒</span>
        <span>Giỏ hàng</span>
        {count > 0 && (
          <span style={{
            background: 'var(--brand-ink)', color: 'var(--brand-primary)',
            borderRadius: 20, padding: '1px 8px', fontSize: '0.75rem', fontWeight: 800,
            fontFamily: 'JetBrains Mono, monospace', minWidth: 20, textAlign: 'center',
          }}>{count}</span>
        )}
      </Link>
    </header>
  )
}
