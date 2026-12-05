import { useEffect, useState } from 'react'
import { adminGetOrders, adminUpdateOrderStatus, formatMoney, type Order } from '../api'

const STATUSES: Order['status'][] = ['New', 'Shipping', 'Completed', 'Cancelled']

const STATUS: Record<string, { bg: string; color: string; label: string; dot: string }> = {
  New:       { bg: 'var(--blue-bg)',           color: 'var(--blue)',       label: 'Mới',         dot: 'var(--blue)' },
  Shipping:  { bg: 'var(--yellow-bg)',          color: 'var(--grade-B-c)', label: 'Đang giao',   dot: 'var(--yellow)' },
  Completed: { bg: 'rgba(5,201,143,.10)',       color: 'var(--grade-A-c)', label: 'Hoàn thành',  dot: 'var(--green)' },
  Cancelled: { bg: 'var(--red-bg)',             color: 'var(--red)',       label: 'Đã huỷ',      dot: 'var(--red)' },
}

export default function AdminOrders() {
  const [orders,   setOrders]  = useState<Order[]>([])
  const [updating, setUpdating] = useState<number | null>(null)
  const [filter,   setFilter]  = useState<string>('')

  const load = () => adminGetOrders().then(setOrders)
  useEffect(() => { load() }, [])

  async function changeStatus(id: number, s: Order['status']) {
    setUpdating(id)
    try {
      await adminUpdateOrderStatus(id, s)
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status: s } : o))
    } catch (e) { alert(e instanceof Error ? e.message : 'Lỗi') }
    finally { setUpdating(null) }
  }

  const revenue = orders.filter(o => o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0)
  const active  = orders.filter(o => o.status === 'New' || o.status === 'Shipping').length
  const shown   = filter ? orders.filter(o => o.status === filter) : orders

  return (
    <main style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontWeight: 800, fontSize: 28, letterSpacing: '-.025em', color: 'var(--ink)', marginBottom: 4 }}>Đơn hàng</h1>
          <p style={{ fontSize: 13, color: 'var(--ink2)' }}>{orders.length} đơn tổng · {active} đang xử lý</p>
        </div>
        <button onClick={load} style={{ height: 34, padding: '0 16px', borderRadius: 8, border: '1px solid var(--line)', background: 'transparent', fontSize: 13, color: 'var(--ink2)', cursor: 'pointer', fontFamily: 'inherit' }}>
          Tải lại
        </button>
      </div>

      {/* KPI strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Tổng đơn',          value: `${orders.length}`, mono: false },
          { label: 'Doanh thu (trừ huỷ)', value: formatMoney(revenue), mono: true },
          { label: 'Đang xử lý',         value: `${active}`, mono: false },
        ].map(k => (
          <div key={k.label} style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 12, padding: '14px 18px' }}>
            <p style={{ fontSize: 11, color: 'var(--ink3)', fontWeight: 600, letterSpacing: '.04em', textTransform: 'uppercase', marginBottom: 6 }}>{k.label}</p>
            <p style={{ fontFamily: k.mono ? "'JetBrains Mono', monospace" : 'inherit', fontWeight: 800, fontSize: 22, letterSpacing: k.mono ? '-.02em' : '-.01em', color: 'var(--ink)' }}>{k.value}</p>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        {[{ v: '', l: 'Tất cả' }, ...STATUSES.map(s => ({ v: s, l: STATUS[s].label }))].map(tab => (
          <button key={tab.v} onClick={() => setFilter(tab.v)} style={{
            padding: '5px 14px', borderRadius: 99, fontSize: 12, fontWeight: filter === tab.v ? 600 : 400,
            border: `1px solid ${filter === tab.v ? 'var(--green)' : 'var(--line)'}`,
            background: filter === tab.v ? 'var(--green)' : 'transparent',
            color: filter === tab.v ? 'var(--ink)' : 'var(--ink2)',
            cursor: 'pointer', fontFamily: 'inherit',
            boxShadow: filter === tab.v ? 'var(--z-green)' : 'none',
            transition: 'all .15s var(--spring)',
          }}>{tab.l}</button>
        ))}
      </div>

      {/* Table */}
      {shown.length === 0
        ? <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--ink2)' }}>Không có đơn hàng nào</div>
        : (
          <div style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 14, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--lift)', borderBottom: '1px solid var(--line)' }}>
                  {['Mã đơn', 'Khách hàng', 'SĐT', 'Tổng tiền', 'Trạng thái', 'Ngày đặt'].map(h => (
                    <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '.05em', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.map((o, idx) => {
                  const ss = STATUS[o.status] ?? STATUS['New']
                  return (
                    <tr key={o.id} style={{ borderTop: idx > 0 ? '1px solid var(--line)' : 'none', transition: 'background .1s' }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--lift)'}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                    >
                      <td style={{ padding: '11px 14px' }}>
                        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 13, color: 'var(--green)' }}>{o.code}</span>
                      </td>
                      <td style={{ padding: '11px 14px', fontSize: 13, fontWeight: 500, color: 'var(--ink)' }}>{o.customer_name}</td>
                      <td style={{ padding: '11px 14px', fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: 'var(--ink2)' }}>{o.customer_phone}</td>
                      <td style={{ padding: '11px 14px', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 13, color: 'var(--ink)' }}>{formatMoney(o.total)}</td>
                      <td style={{ padding: '11px 14px' }}>
                        <div style={{ position: 'relative', display: 'inline-block' }}>
                          <select
                            value={o.status}
                            disabled={updating === o.id}
                            onChange={e => changeStatus(o.id, e.target.value as Order['status'])}
                            style={{
                              appearance: 'none', WebkitAppearance: 'none',
                              background: ss.bg, color: ss.color,
                              border: `1px solid ${ss.color}44`,
                              borderRadius: 99, padding: '4px 28px 4px 10px',
                              fontWeight: 700, fontSize: 11, cursor: 'pointer',
                              fontFamily: 'inherit', outline: 'none',
                              opacity: updating === o.id ? .5 : 1,
                              transition: 'opacity .15s',
                            }}
                          >
                            {STATUSES.map(s => <option key={s} value={s}>{STATUS[s].label}</option>)}
                          </select>
                          {/* Custom chevron */}
                          <svg width="10" height="10" viewBox="0 0 10 10" fill="none"
                            style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                            <path d="M2 3.5L5 6.5L8 3.5" stroke={ss.color} strokeWidth="1.5" strokeLinecap="round"/>
                          </svg>
                        </div>
                      </td>
                      <td style={{ padding: '11px 14px', fontSize: 12, color: 'var(--ink3)', whiteSpace: 'nowrap' }}>
                        {new Date(o.created_at).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )
      }
    </main>
  )
}
