import { useState, type FormEvent } from 'react'
import { lookupOrdersByPhone, formatMoney, type Order } from '../api'

const STATUS_LABEL: Record<string, string> = {
  New: 'Mới', Shipping: 'Đang giao', Completed: 'Hoàn thành', Cancelled: 'Đã huỷ',
}
const STATUS_STYLE: Record<string, { bg: string; color: string; dot: string }> = {
  New:       { bg: '#E8F4FD', color: '#118AB2', dot: '#118AB2' },
  Shipping:  { bg: '#FFF8E1', color: '#9a6f00', dot: '#FFC145' },
  Completed: { bg: '#E6FAF5', color: '#059669', dot: '#06D6A0' },
  Cancelled: { bg: '#FFF0F3', color: '#c0314f', dot: '#EF476F' },
}

export default function OrderLookup() {
  const [phone, setPhone] = useState('')
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSearch(e: FormEvent) {
    e.preventDefault()
    if (!/^0\d{9}$/.test(phone.trim())) {
      setError('10 số, bắt đầu bằng 0 · vd: 0901234567')
      return
    }
    setError(''); setLoading(true)
    try {
      const result = await lookupOrdersByPhone(phone.trim())
      setOrders(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tra cứu, vui lòng thử lại')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main style={{ padding: '32px 24px', maxWidth: 680, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 32, textAlign: 'center' }}>
        <div style={{
          width: 72, height: 72, borderRadius: '50%',
          background: 'linear-gradient(145deg, #E8F4FD, #CCEAF8)',
          boxShadow: '0 12px 40px rgba(17,138,178,.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 34, margin: '0 auto 16px',
        }}>📦</div>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--brand-ink)', letterSpacing: '-0.02em', marginBottom: 8 }}>
          Tra cứu đơn hàng
        </h1>
        <p style={{ color: '#5a7a85', fontSize: '0.92rem' }}>
          Nhập số điện thoại bạn dùng lúc đặt hàng
        </p>
      </div>

      {/* Search form */}
      <div style={{
        background: 'var(--panel)',
        borderRadius: 20,
        padding: '24px',
        boxShadow: '0 8px 40px rgba(7,59,76,.1), 0 0 0 1px rgba(7,59,76,.05)',
        marginBottom: 28,
      }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10 }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <span style={{
              position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
              color: '#5a7a85', fontSize: 16, pointerEvents: 'none',
            }}>📱</span>
            <input
              type="tel"
              placeholder="0901234567"
              value={phone}
              onChange={e => { setPhone(e.target.value); setError('') }}
              style={{
                width: '100%', padding: '12px 14px 12px 42px',
                borderRadius: 10, boxSizing: 'border-box',
                border: `2px solid ${error ? '#EF476F' : '#e0e9ec'}`,
                fontFamily: 'JetBrains Mono, monospace', fontSize: '1rem',
                color: 'var(--brand-ink)', background: error ? '#FFF5F7' : 'var(--bg)',
                transition: 'border-color .15s, box-shadow .15s',
              }}
              onFocus={e => { if (!error) { e.target.style.borderColor = '#06D6A0'; e.target.style.boxShadow = '0 0 0 3px rgba(6,214,160,.15)' } }}
              onBlur={e => { if (!error) { e.target.style.borderColor = '#e0e9ec'; e.target.style.boxShadow = 'none' } }}
            />
          </div>
          <button type="submit" disabled={loading}
            style={{
              background: loading ? '#cdd8db' : 'linear-gradient(135deg, #06D6A0, #00c48c)',
              color: 'var(--brand-ink)', border: 'none', borderRadius: 10,
              padding: '12px 24px', fontWeight: 800, cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit', fontSize: '0.95rem',
              boxShadow: loading ? 'none' : '0 4px 16px rgba(6,214,160,.4)',
              transition: 'all .15s', flexShrink: 0,
            }}
          >
            {loading ? '…' : 'Tra cứu'}
          </button>
        </form>
        {error && (
          <div style={{ color: '#EF476F', fontSize: '0.82rem', marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
            <span>⚠</span> {error}
          </div>
        )}
      </div>

      {/* Results */}
      {orders !== null && (
        orders.length === 0
          ? (
            <div style={{ textAlign: 'center', padding: '48px 24px', color: '#5a7a85' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>Không tìm thấy đơn hàng</div>
              <div style={{ fontSize: '0.88rem' }}>Kiểm tra lại số điện thoại bạn nhập</div>
            </div>
          )
          : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ fontSize: '0.85rem', color: '#5a7a85', marginBottom: 4 }}>
                Tìm thấy <b style={{ color: 'var(--brand-ink)' }}>{orders.length}</b> đơn hàng
              </div>
              {orders.map(o => {
                const ss = STATUS_STYLE[o.status] ?? { bg: '#f0f4f5', color: '#073B4C', dot: '#cdd8db' }
                return (
                  <div key={o.id} style={{
                    background: 'var(--panel)', borderRadius: 18, overflow: 'hidden',
                    boxShadow: '0 4px 20px rgba(7,59,76,.08), 0 0 0 1px rgba(7,59,76,.05)',
                  }}>
                    {/* Card header */}
                    <div style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '16px 20px',
                      borderBottom: '1px solid rgba(7,59,76,.07)',
                    }}>
                      <div>
                        <div style={{
                          fontFamily: 'JetBrains Mono, monospace', fontWeight: 800,
                          fontSize: '1.05rem', color: '#06D6A0', letterSpacing: '0.03em',
                        }}>{o.code}</div>
                        <div style={{ fontSize: '0.78rem', color: '#5a7a85', marginTop: 2 }}>
                          {new Date(o.created_at).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                        </div>
                      </div>
                      <span style={{
                        background: ss.bg, color: ss.color,
                        borderRadius: 20, padding: '5px 14px', fontWeight: 700, fontSize: '0.82rem',
                        display: 'flex', alignItems: 'center', gap: 6,
                      }}>
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: ss.dot, display: 'inline-block' }} />
                        {STATUS_LABEL[o.status] ?? o.status}
                      </span>
                    </div>

                    {/* Lines */}
                    <div style={{ padding: '12px 20px', borderBottom: '1px solid rgba(7,59,76,.07)' }}>
                      {o.lines.map((l, i) => (
                        <div key={i} style={{
                          display: 'flex', justifyContent: 'space-between',
                          fontSize: '0.88rem', marginBottom: i < o.lines.length - 1 ? 8 : 0,
                          color: 'var(--brand-ink)',
                        }}>
                          <span>{l.product_name} <span style={{ color: '#5a7a85' }}>×{l.quantity}</span></span>
                          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 600 }}>
                            {formatMoney(l.unit_price * l.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Totals */}
                    <div style={{ padding: '12px 20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#5a7a85', marginBottom: 8 }}>
                        <span>Phí vận chuyển</span>
                        <span style={{ fontFamily: 'JetBrains Mono, monospace', color: o.shipping_fee === 0 ? '#059669' : 'var(--brand-ink)', fontWeight: 600 }}>
                          {o.shipping_fee === 0 ? 'Miễn phí' : formatMoney(o.shipping_fee)}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1rem', color: 'var(--brand-ink)' }}>
                        <span>Tổng cộng</span>
                        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '1.1rem' }}>{formatMoney(o.total)}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )
      )}
    </main>
  )
}
