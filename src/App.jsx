import { useEffect, useMemo, useRef, useState } from 'react'
import { DEPARTMENTS, STATUSES, seedEmployees } from './data/employees'
import {
  avatarColor,
  downloadCsv,
  formatCompactINR,
  formatDate,
  formatINR,
  initials,
  todayISO,
} from './utils'
import Icon from './components/Icon'

const STORAGE_KEY = 'teamhub.employees.v1'
const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0'
const BUILD_ISO = typeof __BUILD_STAMP__ !== 'undefined' ? __BUILD_STAMP__ : new Date().toISOString()
const BUILD_LABEL =
  new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(BUILD_ISO)) + ' IST'

const SORT_OPTIONS = [
  ['name-asc', 'Name (A–Z)'],
  ['name-desc', 'Name (Z–A)'],
  ['salary-desc', 'Salary (high → low)'],
  ['salary-asc', 'Salary (low → high)'],
  ['joinDate-desc', 'Newest joined'],
  ['joinDate-asc', 'Oldest joined'],
]

const STATUS_CLASS = { Active: 'active', 'On Leave': 'leave', Inactive: 'inactive' }

function loadEmployees() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    // storage blocked or unreadable — fall back to the sample roster
  }
  return seedEmployees
}

function nextId(list) {
  const max = list.reduce((m, e) => {
    const n = Number(String(e.id).replace(/\D/g, ''))
    return Number.isFinite(n) ? Math.max(m, n) : m
  }, 0)
  return 'emp-' + String(max + 1).padStart(3, '0')
}

function validateEmployee(form, employees, selfId) {
  const errs = {}
  const name = form.name.trim()
  if (!name) errs.name = 'Full name is required.'
  else if (name.length < 2) errs.name = 'Name looks too short.'

  const email = form.email.trim().toLowerCase()
  if (!email) errs.email = 'Work email is required.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errs.email = 'Enter a valid email, like name@company.com.'
  else if (employees.some((e) => String(e.email).toLowerCase() === email && e.id !== selfId))
    errs.email = 'Another employee already uses this email.'

  if (!form.role.trim()) errs.role = 'Job title is required.'
  if (!form.department) errs.department = 'Pick a department.'

  if (!form.joinDate) errs.joinDate = 'Joining date is required.'
  else if (form.joinDate > todayISO()) errs.joinDate = 'Joining date cannot be in the future.'

  if (form.salary === '' || form.salary == null) errs.salary = 'Annual salary is required.'
  else if (!Number.isFinite(Number(form.salary)) || Number(form.salary) <= 0) errs.salary = 'Enter an amount greater than 0.'

  const phone = form.phone.trim()
  if (phone && !/^[0-9+\-\s()]{7,18}$/.test(phone)) errs.phone = 'Use digits, spaces, +, - or ( ) only.'

  return errs
}

export default function App() {
  const [employees, setEmployees] = useState(loadEmployees)
  const [query, setQuery] = useState('')
  const [dept, setDept] = useState('All')
  const [status, setStatus] = useState('All')
  const [sort, setSort] = useState({ key: 'name', dir: 'asc' })
  const [modal, setModal] = useState(null) // { mode: 'add' } | { mode: 'edit', employee }
  const [toDelete, setToDelete] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(employees))
    } catch {
      // storage full or blocked — the app still works for this session
    }
  }, [employees])

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const departments = useMemo(() => {
    const set = new Set(DEPARTMENTS)
    employees.forEach((e) => e.department && set.add(e.department))
    return Array.from(set)
  }, [employees])

  const deptCounts = useMemo(() => {
    const counts = { All: employees.length }
    employees.forEach((e) => {
      counts[e.department] = (counts[e.department] || 0) + 1
    })
    return counts
  }, [employees])

  const stats = useMemo(() => {
    const total = employees.length
    const active = employees.filter((e) => e.status === 'Active').length
    const onLeave = employees.filter((e) => e.status === 'On Leave').length
    const inactive = employees.filter((e) => e.status === 'Inactive').length
    const payroll = employees.reduce((sum, e) => sum + (Number(e.salary) || 0), 0)
    return {
      total,
      active,
      onLeave,
      inactive,
      payroll,
      avg: total ? payroll / total : 0,
      deptCount: new Set(employees.map((e) => e.department)).size,
    }
  }, [employees])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const rows = employees.filter((e) => {
      if (dept !== 'All' && e.department !== dept) return false
      if (status !== 'All' && e.status !== status) return false
      if (!q) return true
      return [e.name, e.email, e.role, e.department, e.location, e.phone]
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
    const dir = sort.dir === 'asc' ? 1 : -1
    return [...rows].sort((a, b) => {
      if (sort.key === 'salary') return ((Number(a.salary) || 0) - (Number(b.salary) || 0)) * dir
      if (sort.key === 'joinDate') return String(a.joinDate).localeCompare(String(b.joinDate)) * dir
      return String(a.name).localeCompare(String(b.name)) * dir
    })
  }, [employees, query, dept, status, sort])

  const hasFilters = query.trim() !== '' || dept !== 'All' || status !== 'All'

  function clearFilters() {
    setQuery('')
    setDept('All')
    setStatus('All')
  }

  function toggleSort(key) {
    setSort((s) =>
      s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: key === 'name' ? 'asc' : 'desc' },
    )
  }

  const ariaSort = (key) => (sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none')
  const sortArrow = (key) => (sort.key === key ? (sort.dir === 'asc' ? '▲' : '▼') : '↕')

  function saveEmployee(data) {
    if (modal?.mode === 'edit') {
      const id = modal.employee.id
      setEmployees((list) => list.map((e) => (e.id === id ? { ...e, ...data } : e)))
      setToast({ message: `${data.name} was updated` })
    } else {
      setEmployees((list) => [{ id: nextId(list), ...data }, ...list])
      setToast({ message: `${data.name} was added to the directory` })
    }
    setModal(null)
  }

  function confirmDelete() {
    const target = toDelete
    setEmployees((list) => list.filter((e) => e.id !== target.id))
    setToDelete(null)
    setToast({ message: `${target.name} was removed` })
  }

  function handleExport() {
    if (!filtered.length) {
      setToast({ message: 'Nothing to export with the current filters' })
      return
    }
    const stamp = todayISO().replace(/-/g, '')
    downloadCsv(filtered, `employees-${stamp}.csv`)
    setToast({ message: `Exported ${filtered.length} employee${filtered.length === 1 ? '' : 's'} to CSV` })
  }

  function resetDemo() {
    setEmployees(seedEmployees)
    clearFilters()
    setToast({ message: 'Sample data restored' })
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <Icon name="users" size={20} />
          </span>
          <div>
            <h1>TeamHub</h1>
            <p>Employee management dashboard</p>
          </div>
        </div>
        <div className="topbar-actions">
          <button type="button" className="btn ghost" onClick={handleExport}>
            <Icon name="download" size={16} /> Export CSV
          </button>
          <button type="button" className="btn primary" onClick={() => setModal({ mode: 'add' })}>
            <Icon name="plus" size={16} /> Add employee
          </button>
        </div>
      </header>

      <section className="kpis" aria-label="Workforce summary">
        <Kpi
          icon="users"
          tone="brand"
          label="Total employees"
          value={stats.total}
          sub={`${stats.deptCount} department${stats.deptCount === 1 ? '' : 's'}`}
        />
        <Kpi
          icon="check"
          tone="green"
          label="Active"
          value={stats.active}
          sub={stats.total ? `${Math.round((stats.active / stats.total) * 100)}% of headcount` : 'No records yet'}
        />
        <Kpi icon="clock" tone="amber" label="On leave" value={stats.onLeave} sub={`${stats.inactive} inactive`} />
        <Kpi
          icon="wallet"
          tone="violet"
          label="Average salary"
          value={formatCompactINR(stats.avg)}
          sub={`Monthly payroll ${formatCompactINR(stats.payroll / 12)}`}
        />
      </section>

      <section aria-label="Department filter">
        <div className="tags" role="group" aria-label="Filter by department">
          <button
            type="button"
            className={`tag ${dept === 'All' ? 'is-active' : ''}`}
            aria-pressed={dept === 'All'}
            onClick={() => setDept('All')}
          >
            All <span className="tag-count">{deptCounts.All || 0}</span>
          </button>
          {departments.map((d) => (
            <button
              key={d}
              type="button"
              className={`tag ${dept === d ? 'is-active' : ''}`}
              aria-pressed={dept === d}
              onClick={() => setDept(d)}
            >
              {d} <span className="tag-count">{deptCounts[d] || 0}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="toolbar" aria-label="Search, status filter and sorting">
        <label className="search">
          <Icon name="search" size={16} />
          <span className="sr-only">Search employees</span>
          <input
            type="search"
            placeholder="Search name, email, role…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="select">
          <span className="sr-only">Status filter</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="All">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="select">
          <span className="sr-only">Sort by</span>
          <select
            value={`${sort.key}-${sort.dir}`}
            onChange={(e) => {
              const [key, dir] = e.target.value.split('-')
              setSort({ key, dir })
            }}
          >
            {SORT_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                Sort: {label}
              </option>
            ))}
          </select>
        </label>
        <span className="result-count" aria-live="polite">
          {filtered.length} of {employees.length} shown
        </span>
      </section>

      <section className="table-card" aria-label="Employee directory">
        {filtered.length === 0 ? (
          <div className="empty">
            <Icon name="users" size={30} />
            <h2>No employees match</h2>
            <p>
              {employees.length === 0
                ? 'The directory is empty. Add your first employee to get started.'
                : 'Try a different search, or clear the active filters.'}
            </p>
            {hasFilters && (
              <button type="button" className="btn ghost" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col" aria-sort={ariaSort('name')}>
                    <button type="button" className="th-btn" onClick={() => toggleSort('name')}>
                      Employee <span className="arrow">{sortArrow('name')}</span>
                    </button>
                  </th>
                  <th scope="col">Role</th>
                  <th scope="col">Department</th>
                  <th scope="col">Status</th>
                  <th scope="col" aria-sort={ariaSort('joinDate')}>
                    <button type="button" className="th-btn" onClick={() => toggleSort('joinDate')}>
                      Joined <span className="arrow">{sortArrow('joinDate')}</span>
                    </button>
                  </th>
                  <th scope="col" className="num" aria-sort={ariaSort('salary')}>
                    <button type="button" className="th-btn" onClick={() => toggleSort('salary')}>
                      Salary <span className="arrow">{sortArrow('salary')}</span>
                    </button>
                  </th>
                  <th scope="col" className="cell-actions">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => {
                  const color = avatarColor(e.name)
                  return (
                    <tr key={e.id}>
                      <td className="cell-employee" data-label="Employee">
                        <div className="emp">
                          <span
                            className="avatar"
                            style={{ background: color + '1f', color }}
                            aria-hidden="true"
                          >
                            {initials(e.name)}
                          </span>
                          <div className="emp-text">
                            <span className="emp-name">{e.name}</span>
                            <span className="emp-email">{e.email}</span>
                          </div>
                        </div>
                      </td>
                      <td data-label="Role">
                        <div className="role-cell">
                          <span className="role">{e.role}</span>
                          {e.location && <span className="location">{e.location}</span>}
                        </div>
                      </td>
                      <td data-label="Department">
                        <span className="dept-chip">{e.department}</span>
                      </td>
                      <td data-label="Status">
                        <StatusPill status={e.status} />
                      </td>
                      <td data-label="Joined">{formatDate(e.joinDate)}</td>
                      <td data-label="Salary" className="num salary">
                        {formatINR(e.salary)}
                      </td>
                      <td className="cell-actions">
                        <button
                          type="button"
                          className="row-btn"
                          onClick={() => setModal({ mode: 'edit', employee: e })}
                          aria-label={`Edit ${e.name}`}
                        >
                          <Icon name="edit" size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className="row-btn danger"
                          onClick={() => setToDelete(e)}
                          aria-label={`Delete ${e.name}`}
                        >
                          <Icon name="trash" size={14} /> Delete
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer className="footer">
        <span>
          Records are saved in this browser only.{' '}
          <button type="button" className="link" onClick={resetDemo}>
            Restore sample data
          </button>
        </span>
        <span className="stamp">
          TeamHub v{APP_VERSION} · Build {BUILD_LABEL}
        </span>
      </footer>

      {modal && (
        <EmployeeModal
          employee={modal.mode === 'edit' ? modal.employee : null}
          employees={employees}
          departments={departments}
          onClose={() => setModal(null)}
          onSave={saveEmployee}
        />
      )}

      {toDelete && (
        <ConfirmDialog
          employee={toDelete}
          onCancel={() => setToDelete(null)}
          onConfirm={confirmDelete}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast.message}
        </div>
      )}
    </div>
  )
}

function Kpi({ icon, tone, label, value, sub }) {
  return (
    <article className={`kpi kpi-${tone}`}>
      <span className="kpi-icon" aria-hidden="true">
        <Icon name={icon} size={18} />
      </span>
      <p className="kpi-label">{label}</p>
      <p className="kpi-value">{value}</p>
      <p className="kpi-sub">{sub}</p>
    </article>
  )
}

function StatusPill({ status }) {
  return (
    <span className={`pill pill-${STATUS_CLASS[status] || 'inactive'}`}>
      <i aria-hidden="true" />
      {status}
    </span>
  )
}

function Field({ id, label, error, required, children, wide }) {
  return (
    <div className={`field ${wide ? 'field-wide' : ''}`}>
      <label htmlFor={id}>
        {label}
        {required && (
          <span className="req" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      {children}
      {error && (
        <p className="error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

function EmployeeModal({ employee, employees, departments, onClose, onSave }) {
  const isEdit = Boolean(employee)
  const [form, setForm] = useState(() => ({
    name: employee?.name ?? '',
    email: employee?.email ?? '',
    phone: employee?.phone ?? '',
    role: employee?.role ?? '',
    department: employee?.department ?? departments[0] ?? 'Engineering',
    status: employee?.status ?? 'Active',
    salary: employee ? String(employee.salary) : '',
    joinDate: employee?.joinDate ?? todayISO(),
    location: employee?.location ?? '',
  }))
  const [errors, setErrors] = useState({})
  const nameRef = useRef(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    nameRef.current?.focus()
    const onKey = (ev) => {
      if (ev.key === 'Escape') onCloseRef.current()
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [])

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((errs) => (errs[field] ? { ...errs, [field]: undefined } : errs))
  }

  function handleSubmit(ev) {
    ev.preventDefault()
    const errs = validateEmployee(form, employees, employee?.id)
    setErrors(errs)
    if (Object.keys(errs).length) return
    onSave({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      role: form.role.trim(),
      department: form.department,
      status: form.status,
      salary: Math.round(Number(form.salary)),
      joinDate: form.joinDate,
      location: form.location.trim(),
    })
  }

  const invalid = (field) => (errors[field] ? 'true' : undefined)
  const describedBy = (field, id) => (errors[field] ? `${id}-error` : undefined)

  return (
    <div
      className="overlay"
      onMouseDown={(ev) => {
        if (ev.target === ev.currentTarget) onClose()
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="employee-modal-title">
        <div className="modal-head">
          <div>
            <h2 id="employee-modal-title">{isEdit ? 'Edit employee' : 'Add employee'}</h2>
            <p>
              {isEdit
                ? `Update the record for ${employee.name}.`
                : 'Add someone new to the directory. Fields marked * are required.'}
            </p>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close dialog">
            <Icon name="close" size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <Field id="f-name" label="Full name" required error={errors.name}>
              <input
                ref={nameRef}
                id="f-name"
                type="text"
                placeholder="e.g. Ananya Iyer"
                autoComplete="off"
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                aria-invalid={invalid('name')}
                aria-describedby={describedBy('name', 'f-name')}
              />
            </Field>
            <Field id="f-email" label="Work email" required error={errors.email}>
              <input
                id="f-email"
                type="email"
                placeholder="name@company.com"
                autoComplete="off"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                aria-invalid={invalid('email')}
                aria-describedby={describedBy('email', 'f-email')}
              />
            </Field>
            <Field id="f-phone" label="Phone" error={errors.phone}>
              <input
                id="f-phone"
                type="tel"
                placeholder="+91 98765 43210"
                autoComplete="off"
                value={form.phone}
                onChange={(e) => set('phone', e.target.value)}
                aria-invalid={invalid('phone')}
                aria-describedby={describedBy('phone', 'f-phone')}
              />
            </Field>
            <Field id="f-role" label="Job title" required error={errors.role}>
              <input
                id="f-role"
                type="text"
                placeholder="e.g. Product Designer"
                autoComplete="off"
                value={form.role}
                onChange={(e) => set('role', e.target.value)}
                aria-invalid={invalid('role')}
                aria-describedby={describedBy('role', 'f-role')}
              />
            </Field>
            <Field id="f-dept" label="Department" required error={errors.department}>
              <select
                id="f-dept"
                value={form.department}
                onChange={(e) => set('department', e.target.value)}
                aria-invalid={invalid('department')}
                aria-describedby={describedBy('department', 'f-dept')}
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="f-status" label="Status" required error={errors.status}>
              <select
                id="f-status"
                value={form.status}
                onChange={(e) => set('status', e.target.value)}
                aria-invalid={invalid('status')}
                aria-describedby={describedBy('status', 'f-status')}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="f-salary" label="Annual salary (₹)" required error={errors.salary}>
              <input
                id="f-salary"
                type="number"
                min="0"
                step="1000"
                inputMode="numeric"
                placeholder="e.g. 1200000"
                value={form.salary}
                onChange={(e) => set('salary', e.target.value)}
                aria-invalid={invalid('salary')}
                aria-describedby={describedBy('salary', 'f-salary')}
              />
            </Field>
            <Field id="f-join" label="Joining date" required error={errors.joinDate}>
              <input
                id="f-join"
                type="date"
                max={todayISO()}
                value={form.joinDate}
                onChange={(e) => set('joinDate', e.target.value)}
                aria-invalid={invalid('joinDate')}
                aria-describedby={describedBy('joinDate', 'f-join')}
              />
            </Field>
            <Field id="f-location" label="Location" error={errors.location} wide>
              <input
                id="f-location"
                type="text"
                placeholder="e.g. Bengaluru"
                autoComplete="off"
                value={form.location}
                onChange={(e) => set('location', e.target.value)}
              />
            </Field>
          </div>

          <div className="modal-foot">
            <button type="button" className="btn ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn primary">
              {isEdit ? 'Save changes' : 'Add employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function ConfirmDialog({ employee, onCancel, onConfirm }) {
  const cancelRef = useRef(null)
  const onCancelRef = useRef(onCancel)
  onCancelRef.current = onCancel

  useEffect(() => {
    cancelRef.current?.focus()
    const onKey = (ev) => {
      if (ev.key === 'Escape') onCancelRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div
      className="overlay"
      onMouseDown={(ev) => {
        if (ev.target === ev.currentTarget) onCancel()
      }}
    >
      <div className="modal modal-sm" role="alertdialog" aria-modal="true" aria-labelledby="delete-title">
        <h2 id="delete-title">Remove {employee.name}?</h2>
        <p>
          This deletes the employee record from the directory. It can&rsquo;t be undone, but you can restore the
          sample data from the footer.
        </p>
        <div className="modal-foot">
          <button type="button" className="btn ghost" ref={cancelRef} onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn danger" onClick={onConfirm}>
            Delete employee
          </button>
        </div>
      </div>
    </div>
  )
}
