# TeamHub — Employee Management Dashboard (React)

A single-page employee management app built with **React 18 + Vite**. It shows, adds, updates and removes
employee records, with KPI summary cards, department filter tags, a modal editor and CSV export.
All data is kept in the browser's `localStorage` — no backend needed.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle in dist/ (single self-contained index.html)
npm run preview  # serve the production build
```

The `dist/index.html` produced by `npm run build` is fully self-contained (JS + CSS inlined), so it can be
opened by double-clicking the file too.

## Features

| Feature | Where |
| --- | --- |
| KPI summary cards (total, active, on leave, average salary + monthly payroll) | `src/App.jsx` → `Kpi` |
| Department filter tags with live counts | `src/App.jsx` → `.tags` |
| Search (name, email, role, department, location, phone), status filter, sorting | `src/App.jsx` → `filtered` |
| Add / edit employee in a modal with inline validation (required fields, email format, duplicate email, salary > 0, joining date not in the future) | `src/App.jsx` → `EmployeeModal`, `validateEmployee` |
| Delete with a confirmation dialog | `src/App.jsx` → `ConfirmDialog` |
| CSV export of the currently filtered rows (Excel-safe UTF-8 BOM, quoted cells) | `src/utils.js` → `buildCsv`, `downloadCsv` |
| Persistence via `localStorage` + "Restore sample data" | `src/App.jsx` |
| Responsive layout: table → cards and modal → bottom sheet under 760px | `src/styles.css` |
| Accessibility: labelled controls, `aria-sort`, `aria-invalid`, `role="dialog"`, Esc to close, focus on open | `src/App.jsx` |

## Project structure

```
index.html
vite.config.js          # React + single-file build, injects build stamp/version
src/
  main.jsx
  App.jsx               # dashboard, KPIs, filters, table, modal editor, delete confirm
  styles.css            # all styling, responsive rules
  utils.js              # currency/date formatting, initials, CSV builder + download
  data/employees.js     # departments, statuses, 14 sample employees
  components/Icon.jsx   # inline SVG icon set
```

## Editing an employee

1. Click **Edit** on a row → the modal opens prefilled.
2. Change any field and click **Save changes**. The row, KPIs and department counts update immediately.
3. **Add employee** uses the same modal with empty fields; IDs continue from the highest existing one.

## CSV columns

`ID, Name, Email, Phone, Job title, Department, Status, Annual salary (INR), Joining date, Location`
