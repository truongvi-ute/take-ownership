import { useEffect, useState } from 'react'
import { adminGetProducts, adminCreateProduct, adminUpdateProduct, formatMoney, type Product } from '../api'
import GradeBadge from '../components/GradeBadge'

const GRADES = ['A', 'B', 'C', 'Parts'] as const
const CATEGORIES = ['laptop', 'dien-thoai', 'may-tinh-bang', 'phu-kien'] as const
const CAT: Record<string, string> = { laptop: 'Laptop', 'dien-thoai': 'Điện thoại', 'may-tinh-bang': 'Máy tính bảng', 'phu-kien': 'Phụ kiện' }

const empty = (): Omit<Product, 'id'> => ({ name: '', category: 'laptop', grade: 'A', battery: null, price: 0, stock: 0, description: '', image: null })

/* ── FloatField (same pattern as CheckoutPage) ── */
function FloatField({ id, label, type = 'text', value, onChange }: {
  id: string; label: string; type?: string; value: string | number; onChange: (v: string) => void
}) {
  const [focused, setFocused] = useState(false)
  const v = String(value)
  const lifted = focused || v.length > 0
  return (
    <div style={{ position: 'relative', marginBottom: 16 }}>
      <input id={id} type={type} value={v} onChange={e => onChange(e.target.value)}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        placeholder=" "
        style={{
          width: '100%', height: 48,
          padding: lifted ? '18px 12px 4px' : '12px',
          borderRadius: 8, border: `1.5px solid ${focused ? 'var(--green)' : 'var(--line)'}`,
          fontSize: 13, fontFamily: 'inherit', background: 'var(--bg)',
          outline: 'none', boxSizing: 'border-box',
          transition: 'border-color .15s, padding .15s',
          boxShadow: focused ? '0 0 0 3px rgba(5,201,143,.13)' : 'none',
        }}
      />
      <label htmlFor={id} style={{
        position: 'absolute', left: 12,
        top: lifted ? 7 : 15, fontSize: lifted ? 10 : 13,
        fontWeight: lifted ? 600 : 400,
        color: focused ? 'var(--green)' : 'var(--ink3)',
        letterSpacing: lifted ? '.04em' : '0',
        textTransform: lifted ? 'uppercase' : 'none',
        pointerEvents: 'none',
        transition: 'top .15s var(--spring), font-size .15s, color .15s',
      }}>{label}</label>
    </div>
  )
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [editing,  setEditing]  = useState<Product | null>(null)
  const [creating, setCreating] = useState(false)
  const [form,     setForm]     = useState<Omit<Product, 'id'>>(empty())
  const [saving,   setSaving]   = useState(false)
  const [search,   setSearch]   = useState('')

  const load = () => adminGetProducts().then(setProducts)
  useEffect(() => { load() }, [])

  const startCreate = () => { setForm(empty()); setEditing(null); setCreating(true) }
  const startEdit   = (p: Product) => { setForm({ name: p.name, category: p.category, grade: p.grade, battery: p.battery, price: p.price, stock: p.stock, description: p.description, image: p.image }); setEditing(p); setCreating(false) }
  const cancel      = () => { setEditing(null); setCreating(false) }

  const save = async () => {
    if (!form.name.trim()) return
    setSaving(true)
    try { if (editing) await adminUpdateProduct(editing.id, form); else await adminCreateProduct(form); await load(); cancel() }
    finally { setSaving(false) }
  }

  const needsBattery = ['laptop', 'dien-thoai', 'may-tinh-bang'].includes(form.category)
  const shown = search ? products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || CAT[p.category]?.toLowerCase().includes(search.toLowerCase())) : products

  return (
    <main style={{ maxWidth: 1040, margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontWeight: 800, fontSize: 28, letterSpacing: '-.025em', color: 'var(--ink)', marginBottom: 4 }}>Sản phẩm</h1>
          <p style={{ fontSize: 13, color: 'var(--ink2)' }}>{products.length} sản phẩm · {products.filter(p => p.stock === 0).length} hết hàng</p>
        </div>
        {!creating && !editing && (
          <button onClick={startCreate} style={{
            height: 36, padding: '0 18px', borderRadius: 8, border: 'none',
            background: 'var(--green)', color: 'var(--ink)', fontWeight: 700, fontSize: 13,
            cursor: 'pointer', fontFamily: 'inherit', boxShadow: 'var(--z-green)',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <span style={{ fontSize: 16, lineHeight: 1 }}>+</span> Thêm sản phẩm
          </button>
        )}
      </div>

      {/* Form panel — slide open */}
      {(creating || editing) && (
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 16,
          padding: 24, marginBottom: 24,
          boxShadow: 'var(--z3)',
          animation: 'fadeUp .25s var(--ease-o) both',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontWeight: 700, fontSize: 16, color: 'var(--ink)' }}>
              {creating ? 'Thêm sản phẩm mới' : `Sửa: ${editing?.name}`}
            </h2>
            <button onClick={cancel} style={{ background: 'none', border: 'none', fontSize: 18, color: 'var(--ink3)', cursor: 'pointer', lineHeight: 1 }}>×</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
            <FloatField id="f-name" label="Tên sản phẩm" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} />

            {/* Category select */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 6 }}>Danh mục</label>
              <select value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value, battery: ['laptop','dien-thoai','may-tinh-bang'].includes(e.target.value) ? (f.battery ?? 100) : null }))}
                style={{ width: '100%', height: 40, padding: '0 12px', borderRadius: 8, border: '1.5px solid var(--line)', fontSize: 13, background: 'var(--bg)', cursor: 'pointer', outline: 'none' }}>
                {CATEGORIES.map(c => <option key={c} value={c}>{CAT[c]}</option>)}
              </select>
            </div>

            {/* Grade select */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 6 }}>Grade</label>
              <div style={{ display: 'flex', gap: 6 }}>
                {GRADES.map(g => (
                  <button key={g} type="button" onClick={() => setForm(f => ({ ...f, grade: g as Product['grade'] }))}
                    style={{
                      flex: 1, height: 36, borderRadius: 8, border: `1.5px solid ${form.grade === g ? 'var(--green)' : 'var(--line)'}`,
                      background: form.grade === g ? 'var(--green-bg)' : 'transparent',
                      color: form.grade === g ? 'var(--grade-A-c)' : 'var(--ink2)',
                      fontWeight: form.grade === g ? 700 : 400, fontSize: 12,
                      cursor: 'pointer', fontFamily: 'inherit',
                      transition: 'all .15s var(--spring)',
                    }}>{g}</button>
                ))}
              </div>
            </div>

            {needsBattery && <FloatField id="f-bat" label="Pin (%)" type="number" value={form.battery ?? ''} onChange={v => setForm(f => ({ ...f, battery: v ? Number(v) : null }))} />}
            <FloatField id="f-price" label="Giá (VND)" type="number" value={form.price} onChange={v => setForm(f => ({ ...f, price: Number(v) }))} />
            <FloatField id="f-stock" label="Tồn kho" type="number" value={form.stock} onChange={v => setForm(f => ({ ...f, stock: Number(v) }))} />
          </div>

          {/* Description */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 6 }}>Mô tả</label>
            <textarea value={form.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3}
              style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid var(--line)', fontSize: 13, fontFamily: 'inherit', background: 'var(--bg)', resize: 'vertical', outline: 'none', boxSizing: 'border-box' }}
              onFocus={e => { e.target.style.borderColor = 'var(--green)'; e.target.style.boxShadow = '0 0 0 3px rgba(5,201,143,.13)' }}
              onBlur={e => { e.target.style.borderColor = 'var(--line)'; e.target.style.boxShadow = 'none' }}
            />
          </div>
          <FloatField id="f-img" label="Đường dẫn ảnh (vd: images/macbook-air-m1.jpg)" value={form.image || ''} onChange={v => setForm(f => ({ ...f, image: v || null }))} />

          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button onClick={save} disabled={saving} style={{
              height: 38, padding: '0 24px', borderRadius: 8, border: 'none',
              background: saving ? 'var(--line)' : 'var(--green)', color: saving ? 'var(--ink2)' : 'var(--ink)',
              fontWeight: 700, fontSize: 13, cursor: saving ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
              boxShadow: saving ? 'none' : 'var(--z-green)',
            }}>{saving ? 'Đang lưu…' : editing ? 'Lưu thay đổi' : 'Tạo sản phẩm'}</button>
            <button onClick={cancel} style={{ height: 38, padding: '0 18px', borderRadius: 8, border: '1px solid var(--line)', background: 'transparent', fontSize: 13, color: 'var(--ink2)', cursor: 'pointer', fontFamily: 'inherit' }}>Huỷ</button>
          </div>
        </div>
      )}

      {/* Search */}
      <div style={{ position: 'relative', maxWidth: 320, marginBottom: 16 }}>
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none"
          style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
          <circle cx="5.5" cy="5.5" r="4" stroke="var(--ink3)" strokeWidth="1.4"/>
          <path d="M9 9L11.5 11.5" stroke="var(--ink3)" strokeWidth="1.4" strokeLinecap="round"/>
        </svg>
        <input placeholder="Tìm sản phẩm…" value={search} onChange={e => setSearch(e.target.value)}
          style={{ width: '100%', padding: '7px 10px 7px 28px', borderRadius: 8, border: '1px solid var(--line)', fontSize: 13, background: 'var(--bg)', outline: 'none', boxSizing: 'border-box' }}
          onFocus={e => { e.target.style.borderColor = 'var(--green)'; e.target.style.boxShadow = '0 0 0 3px rgba(5,201,143,.13)' }}
          onBlur={e => { e.target.style.borderColor = 'var(--line)'; e.target.style.boxShadow = 'none' }}
        />
      </div>

      {/* Table */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 14, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--lift)', borderBottom: '1px solid var(--line)' }}>
              {['Tên sản phẩm', 'Danh mục', 'Grade', 'Pin', 'Giá', 'Tồn kho', ''].map(h => (
                <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '.05em', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((p, idx) => (
              <tr key={p.id}
                style={{ borderTop: idx > 0 ? '1px solid var(--line)' : 'none', transition: 'background .1s' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--lift)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
              >
                <td style={{ padding: '11px 14px', fontWeight: 600, fontSize: 13, color: 'var(--ink)', maxWidth: 240 }}>
                  <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
                </td>
                <td style={{ padding: '11px 14px', fontSize: 12, color: 'var(--ink2)' }}>
                  <span style={{ background: 'rgba(10,46,58,.06)', borderRadius: 6, padding: '2px 8px', fontWeight: 500 }}>{CAT[p.category] ?? p.category}</span>
                </td>
                <td style={{ padding: '11px 14px' }}><GradeBadge grade={p.grade} /></td>
                <td style={{ padding: '11px 14px', fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>
                  {p.battery !== null
                    ? <span style={{ color: p.battery >= 80 ? 'var(--green)' : p.battery >= 50 ? 'var(--yellow)' : 'var(--red)', fontWeight: 700 }}>{p.battery}%</span>
                    : <span style={{ color: 'var(--ink3)' }}>—</span>
                  }
                </td>
                <td style={{ padding: '11px 14px', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 13, color: 'var(--ink)' }}>{formatMoney(p.price)}</td>
                <td style={{ padding: '11px 14px' }}>
                  <span style={{
                    fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 12,
                    color: p.stock === 0 ? 'var(--red)' : p.stock <= 3 ? 'var(--grade-B-c)' : 'var(--ink)',
                    background: p.stock === 0 ? 'var(--red-bg)' : p.stock <= 3 ? 'var(--yellow-bg)' : 'transparent',
                    borderRadius: 6, padding: p.stock <= 3 ? '2px 7px' : '0',
                  }}>
                    {p.stock === 0 ? 'Hết hàng' : p.stock}
                  </span>
                </td>
                <td style={{ padding: '11px 14px' }}>
                  <button onClick={() => startEdit(p)} style={{
                    height: 28, padding: '0 12px', borderRadius: 6, border: '1px solid var(--line)',
                    background: 'transparent', fontSize: 12, color: 'var(--ink2)', cursor: 'pointer', fontFamily: 'inherit',
                    transition: 'border-color .1s, color .1s',
                  }}
                    onMouseEnter={e => { const b = e.currentTarget as HTMLElement; b.style.borderColor = 'var(--green)'; b.style.color = 'var(--grade-A-c)' }}
                    onMouseLeave={e => { const b = e.currentTarget as HTMLElement; b.style.borderColor = 'var(--line)'; b.style.color = 'var(--ink2)' }}
                  >Sửa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--ink2)', fontSize: 13 }}>Không tìm thấy sản phẩm nào</div>
        )}
      </div>
    </main>
  )
}
