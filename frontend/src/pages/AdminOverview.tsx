import { useEffect, useState } from 'react'
import { adminGetOverview, formatMoney, type AdminOverview } from '../api'

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminOverview | null>(null)

  useEffect(() => { adminGetOverview().then(setData) }, [])

  if (!data) return <main style={{ padding: 24 }}>Loading…</main>

  return (
    <main style={{ padding: 24, maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 20 }}>Overview</h1>

      {/* KPI cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'Revenue (excl. cancelled)', value: formatMoney(data.revenue), mono: true, color: 'var(--brand-primary)' },
          { label: 'Total orders', value: data.total_orders, mono: false, color: undefined },
          { label: 'Active orders', value: data.active_orders, mono: false, color: '#118AB2' },
          { label: 'Low stock items', value: data.low_stock.length, mono: false, color: data.low_stock.length > 0 ? '#EF476F' : undefined },
        ].map(card => (
          <div key={card.label} style={{
            background: 'var(--panel, #fff)', borderRadius: 12, padding: '18px 20px',
            boxShadow: '0 2px 8px rgba(7,59,76,.07)',
          }}>
            <div style={{ fontSize: '0.78rem', color: '#5a7a85', marginBottom: 6 }}>{card.label}</div>
            <div style={{
              fontWeight: 700, fontSize: '1.4rem',
              fontFamily: card.mono ? 'JetBrains Mono, monospace' : 'inherit',
              color: card.color ?? 'var(--brand-ink)',
            }}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* Low stock table */}
      {data.low_stock.length > 0 && (
        <>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 12 }}>
            Low stock <span style={{ color: '#EF476F' }}>({data.low_stock.length})</span>
          </h2>
          <div style={{ background: 'var(--panel, #fff)', borderRadius: 12, overflow: 'hidden', boxShadow: '0 1px 4px rgba(7,59,76,.07)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: '#f0f4f5' }}>
                  {['Product', 'Category', 'Stock'].map(h => (
                    <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 600, color: '#5a7a85', fontSize: '0.85rem' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.low_stock.map(p => (
                  <tr key={p.id} style={{ borderTop: '1px solid #f0f4f5' }}>
                    <td style={{ padding: '10px 14px', fontWeight: 600 }}>{p.name}</td>
                    <td style={{ padding: '10px 14px', color: '#5a7a85', fontSize: '0.85rem' }}>{p.category}</td>
                    <td style={{ padding: '10px 14px' }}>
                      <span style={{
                        fontFamily: 'JetBrains Mono, monospace', fontWeight: 700,
                        color: p.stock === 0 ? '#EF476F' : '#FFC145',
                      }}>
                        {p.stock === 0 ? 'Sold out' : p.stock}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {data.low_stock.length === 0 && (
        <p style={{ color: '#5a7a85', fontSize: '0.9rem' }}>All products have sufficient stock.</p>
      )}
    </main>
  )
}
