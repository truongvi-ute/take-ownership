import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../hooks/useCart'

export default function Header() {
  const { items } = useCart()
  const count = items.reduce((s, i) => s + i.quantity, 0)
  const { pathname } = useLocation()

  const navLink = (to: string, label: string, exact = false) => {
    const active = exact ? pathname === to : pathname === to || pathname.startsWith(to + '/')
    return (
      <Link to={to} style={{
        color: active ? 'var(--brand-primary)' : 'var(--brand-ink)',
        fontWeight: active ? 700 : 500,
        fontSize: '0.9rem',
        paddingBottom: 2,
        borderBottom: active ? '2px solid var(--brand-primary)' : '2px solid transparent',
        transition: 'color 0.15s',
        whiteSpace: 'nowrap',
      }}>
        {label}
      </Link>
    )
  }

  const isAdmin = pathname.startsWith('/admin')

  return (
    <header style={{
      background: 'var(--panel)',
      padding: '0 24px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      height: 56,
      boxShadow: '0 1px 0 rgba(7,59,76,.08)',
      position: 'sticky', top: 0, zIndex: 100,
    }}>
      <Link to="/" style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--brand-ink)', letterSpacing: '-0.02em', flexShrink: 0 }}>
        Take Ownership
      </Link>

      <nav style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        {navLink('/', 'Store', true)}
        {navLink('/orders/lookup', 'My orders')}

        {/* Admin section */}
        <span style={{ color: '#cdd8db', fontSize: '0.8rem' }}>|</span>
        {navLink('/admin', 'Overview', true)}
        {navLink('/admin/products', 'Products')}
        {navLink('/admin/orders', 'Orders')}

        <Link to="/cart" style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'var(--brand-primary)', color: 'var(--brand-ink)',
          borderRadius: 8, padding: '6px 16px', fontWeight: 700, fontSize: '0.9rem',
          transition: 'opacity 0.15s', marginLeft: 4,
        }}>
          <span>Cart</span>
          {count > 0 && (
            <span style={{
              background: '#073B4C', color: '#06D6A0',
              borderRadius: 20, padding: '1px 7px', fontSize: '0.75rem', fontWeight: 700,
              fontFamily: 'JetBrains Mono, monospace',
            }}>
              {count}
            </span>
          )}
        </Link>
      </nav>
    </header>
  )
}
