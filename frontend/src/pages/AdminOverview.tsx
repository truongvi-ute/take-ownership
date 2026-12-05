import { useEffect, useState } from 'react'
import { adminGetOverview, formatMoney, type AdminOverview } from '../api'

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminOverview | null>(null)

  useEffect(() => { adminGetOverview().then(setData) }, [])

  if (!data) return (
    <main style={{ padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
      <div style={{ color: '#5a7a85', fontSize: '0.9rem' }}>Đang tải…</div>
    </main>
  )

  const kpis = [
    {
      label: 'Doanh thu',
      sub: 'Trừ đơn huỷ',
      value: formatMoney(data.revenue),
      mono: true,
      icon: '💰',
      grad: 'linear-gradient(135deg, #E6FAF5, #CCEEEB)',
      border: 'rgba(6,214,160,.25)',
      valueColor: '#059669',
    },
    {
      label: 'Tổng đơn hàng',
      sub: 'Tất cả trạng thái',
      value: data.total_orders,
      mono: false,
      icon: '📋',
      grad: 'linear-gradient(135deg, #EBF5FF, #D6ECFF)',
      border: 'rgba(17,138,178,.2)',
      valueColor: '#118AB2',
    },
    {
      label: 'Đơn đang xử lý',
      sub: 'Mới + Đang giao',
      value: data.active_orders,
      mono: false,
      icon: '⚡',
      grad: 'linear-gradient(135deg, #FFF8E1, #FFF3CC)',
      border: 'rgba(255,193,69,.3)',
      valueColor: '#c8860a',
    },
    {
      label: 'Hàng sắp hết',
      sub: 'Tồn kho ≤ 3',
      value: data.low_stock.length,
      mono: false,
      icon: data.low_stock.length > 0 ? '⚠️' : '✅',
      grad: data.low_stock.length > 0
        ? 'linear-gradient(135deg, #FFF0F3, #FFE0E6)'
        : 'linear-gradient(135deg, #E6FAF5, #CCEEEB)',
      border: data.low_stock.length > 0 ? 'rgba(239,71,111,.25)' : 'rgba(6,214,160,.2)',
      valueColor: data.low_stock.length > 0 ? '#EF476F' : '#059669',
    },
  ]

  return (
    <main style={{ padding: '32px 24px', maxWidth: 960, margin: '0 auto' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--brand-ink)', letterSpacing: '-0.02em', marginBottom: 6 }}>
          Tổng quan
        </h1>
        <p style={{ color: '#5a7a85', fontSize: '0.9rem' }}>Nhìn nhanh tình hình cửa hàng hôm nay</p>
      </div>

      {/* KPI cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 16, marginBottom: 36 }}>
        {kpis.map(k => (
          <div key={k.label} style={{
            background: k.grad,
            borderRadius: 18,
            padding: '20px 22px',
            border: `1.5px solid ${k.border}`,
            boxShadow: '0 4px 20px rgba(7,59,76,.07)',
            transition: 'transform .2s, box-shadow .2s',
          }}
            onMouseEnter={e => {
              const d = e.currentTarget as HTMLDivElement
              d.style.transform = 'translateY(-3px)'
              d.style.boxShadow = '0 10px 32px rgba(7,59,76,.12)'
            }}
            onMouseLeave={e => {
              const d = e.currentTarget as HTMLDivElement
              d.style.transform = ''
              d.style.boxShadow = '0 4px 20px rgba(7,59,76,.07)'
            }}
          >
            <div style={{ fontSize: 28, marginBottom: 10 }}>{k.icon}</div>
            <div style={{ fontSize: '0.78rem', color: '#5a7a85', fontWeight: 600, marginBottom: 4 }}>{k.label}</div>
            <div style={{
              fontWeight: 900,
              fontSize: typeof k.value === 'string' ? '1.3rem' : '2rem',
              fontFamily: k.mono ? 'JetBrains Mono, monospace' : 'inherit',
              color: k.valueColor,
              letterSpacing: k.mono ? '-0.02em' : undefined,
              lineHeight: 1.1,
            }}>
              {k.value}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#5a7a85', marginTop: 4 }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Low stock */}
      {data.low_stock.length > 0 && (
        <div>
          <h2 style={{
            fontSize: '1rem', fontWeight: 800, marginBottom: 14,
            color: 'var(--brand-ink)', display: 'flex', alignItems: 'center', gap: 8,
          }}>
            Hàng sắp hết
            <span style={{
              background: '#EF476F22', color: '#EF476F',
              borderRadius: 20, padding: '2px 10px', fontSize: '0.82rem', fontWeight: 700,
            }}>{data.low_stock.length}</span>
          </h2>
          <div style={{
            background: 'var(--panel)',
            borderRadius: 18, overflow: 'hidden',
            boxShadow: '0 4px 20px rgba(7,59,76,.08), 0 0 0 1px rgba(7,59,76,.05)',
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: 'var(--bg)' }}>
                  {['Sản phẩm', 'Danh mục', 'Tồn kho'].map((h, i) => (
                    <th key={h} style={{
                      padding: '12px 18px', textAlign: i === 2 ? 'right' : 'left',
                      fontWeight: 700, color: '#5a7a85', fontSize: '0.82rem',
                      textTransform: 'uppercase', letterSpacing: '0.05em',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.low_stock.map((p, idx) => (
                  <tr key={p.id} style={{
                    borderTop: '1px solid rgba(7,59,76,.06)',
                    background: idx % 2 === 0 ? 'transparent' : 'rgba(7,59,76,.015)',
                    transition: 'background .15s',
                  }}>
                    <td style={{ padding: '12px 18px', fontWeight: 700, color: 'var(--brand-ink)' }}>{p.name}</td>
                    <td style={{ padding: '12px 18px', color: '#5a7a85', fontSize: '0.85rem' }}>
                      <span style={{
                        background: 'rgba(7,59,76,.07)', borderRadius: 6,
                        padding: '2px 8px', fontWeight: 600,
                      }}>{p.category}</span>
                    </td>
                    <td style={{ padding: '12px 18px', textAlign: 'right' }}>
                      <span style={{
                        fontFamily: 'JetBrains Mono, monospace', fontWeight: 800,
                        background: p.stock === 0 ? '#EF476F22' : '#FFC14533',
                        color: p.stock === 0 ? '#EF476F' : '#9a6f00',
                        borderRadius: 20, padding: '3px 12px', fontSize: '0.85rem',
                      }}>
                        {p.stock === 0 ? 'Hết hàng' : `còn ${p.stock}`}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {data.low_stock.length === 0 && (
        <div style={{
          background: 'linear-gradient(135deg, #E6FAF5, #CCEEEB)',
          borderRadius: 14, padding: '18px 24px',
          border: '1.5px solid rgba(6,214,160,.25)',
          display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.9rem',
          color: '#059669', fontWeight: 600,
        }}>
          <span style={{ fontSize: 22 }}>✅</span>
          Tất cả sản phẩm đều có đủ hàng tồn kho.
        </div>
      )}
    </main>
  )
}
