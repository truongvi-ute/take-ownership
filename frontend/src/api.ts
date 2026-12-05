const BASE = '/api'

export interface Product {
  id: string
  name: string
  category: string
  grade: 'A' | 'B' | 'C' | 'Parts'
  battery: number | null
  price: number
  stock: number
  description: string | null
  image: string | null
}

export interface OrderLine {
  product_id: string
  product_name: string
  unit_price: number
  quantity: number
}

export interface Order {
  id: number
  code: string
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  subtotal: number
  shipping_fee: number
  total: number
  status: 'New' | 'Shipping' | 'Completed' | 'Cancelled'
  created_at: string
  lines: OrderLine[]
}

export interface CartLine {
  product_id: string
  quantity: number
}

export interface CheckoutRequest {
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  lines: CartLine[]
}

// Products (store)
export const getProducts = (params?: { search?: string; category?: string; grade?: string }) => {
  const clean: Record<string, string> = {}
  if (params?.search) clean.search = params.search
  if (params?.category) clean.category = params.category
  if (params?.grade) clean.grade = params.grade
  const qs = new URLSearchParams(clean).toString()
  return fetch(`${BASE}/products${qs ? '?' + qs : ''}`).then(r => r.json() as Promise<Product[]>)
}

export const getProduct = (id: string) =>
  fetch(`${BASE}/products/${id}`).then(r => r.json() as Promise<Product>)

// Checkout
export const createOrder = (data: CheckoutRequest) =>
  fetch(`${BASE}/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).then(async r => {
    if (!r.ok) { const err = await r.json(); throw new Error(err.detail || 'Order failed') }
    return r.json() as Promise<{ order_code: string; total: number; shipping_fee: number }>
  })

// Admin
export const adminGetProducts = () =>
  fetch(`${BASE}/admin/products`).then(r => r.json() as Promise<Product[]>)

export const adminCreateProduct = (data: Omit<Product, 'id'>) =>
  fetch(`${BASE}/admin/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).then(r => r.json())

export const adminUpdateProduct = (id: string, data: Omit<Product, 'id'>) =>
  fetch(`${BASE}/admin/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).then(r => r.json())

export const adminGetOrders = () =>
  fetch(`${BASE}/admin/orders`).then(r => r.json() as Promise<Order[]>)

export const adminUpdateOrderStatus = (id: number, status: Order['status']) =>
  fetch(`${BASE}/admin/orders/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  }).then(async r => {
    if (!r.ok) { const err = await r.json(); throw new Error(err.detail || 'Update failed') }
    return r.json()
  })

export const lookupOrdersByPhone = (phone: string) =>
  fetch(`${BASE}/orders/lookup?phone=${encodeURIComponent(phone)}`).then(async r => {
    if (!r.ok) { const err = await r.json(); throw new Error(err.detail || 'Lookup failed') }
    return r.json() as Promise<Order[]>
  })

export interface AdminOverview {
  revenue: number
  total_orders: number
  active_orders: number
  low_stock: { id: string; name: string; stock: number; category: string }[]
}

export const adminGetOverview = () =>
  fetch(`${BASE}/admin/overview`).then(r => r.json() as Promise<AdminOverview>)

// Categories & grades
export const getCategories = () =>
  fetch(`${BASE}/categories`).then(r => r.json() as Promise<{ slug: string; name: string }[]>)

export const getGrades = () =>
  fetch(`${BASE}/grades`).then(r => r.json() as Promise<{ code: string; name: string }[]>)

// Helpers
export const formatMoney = (vnd: number) =>
  vnd.toLocaleString('vi-VN') + ' ₫'

export const imageUrl = (path: string | null) => {
  if (!path) return null
  // Strip any leading /images/, images/, seed/images/ then prepend /images/
  const filename = path.replace(/^(\/images\/|images\/|seed\/images\/)/, '')
  return `/images/${filename}`
}

export const GRADE_LABEL: Record<string, string> = {
  A: 'Like new', B: 'Light wear', C: 'Visible wear', Parts: 'For parts'
}

export const GRADE_COLOR: Record<string, string> = {
  A: '#06D6A0', B: '#FFC145', C: '#F78C6B', Parts: '#EF476F'
}
