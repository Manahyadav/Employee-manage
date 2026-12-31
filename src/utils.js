const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const dateFmt = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

export function formatINR(n) {
  return '₹' + inr.format(Math.round(Number(n) || 0))
}

// Compact Indian format for KPI cards: ₹13.3 L, ₹1.86 Cr
export function formatCompactINR(n) {
  const v = Number(n) || 0
  if (v >= 1e7) return '₹' + (v / 1e7).toFixed(2) + ' Cr'
  if (v >= 1e5) return '₹' + (v / 1e5).toFixed(1) + ' L'
  return formatINR(v)
}

export function formatDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso + 'T00:00:00')
  if (Number.isNaN(d.getTime())) return iso
  return dateFmt.format(d)
}

export function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  const first = parts[0][0]
  const last = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (first + last).toUpperCase()
}

const AVATAR_COLORS = ['#4f46e5', '#0891b2', '#059669', '#d97706', '#db2777', '#7c3aed', '#2563eb', '#dc2626']

export function avatarColor(name = '') {
  let h = 0
  for (const ch of String(name)) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return AVATAR_COLORS[h % AVATAR_COLORS.length]
}

export function todayISO() {
  const d = new Date()
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

const CSV_COLUMNS = [
  ['ID', 'id'],
  ['Name', 'name'],
  ['Email', 'email'],
  ['Phone', 'phone'],
  ['Job title', 'role'],
  ['Department', 'department'],
  ['Status', 'status'],
  ['Annual salary (INR)', 'salary'],
  ['Joining date', 'joinDate'],
  ['Location', 'location'],
]

function csvCell(value) {
  const s = value == null ? '' : String(value)
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
}

export function buildCsv(rows) {
  const header = CSV_COLUMNS.map(([label]) => csvCell(label)).join(',')
  const lines = rows.map((row) => CSV_COLUMNS.map(([, key]) => csvCell(row[key])).join(','))
  return [header, ...lines].join('\r\n')
}

export function downloadCsv(rows, filename) {
  // The BOM makes Excel open the ₹/UTF-8 text correctly.
  const blob = new Blob(['\uFEFF' + buildCsv(rows)], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
