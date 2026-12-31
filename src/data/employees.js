// Departments offered in the form. Any department found in stored data is
// merged in at runtime, so the list never loses a value.
export const DEPARTMENTS = ['Engineering', 'Design', 'Product', 'Marketing', 'Sales', 'People Ops', 'Finance']

export const STATUSES = ['Active', 'On Leave', 'Inactive']

// Sample roster loaded on first visit. All data lives in the browser only.
export const seedEmployees = [
  { id: 'emp-001', name: 'Aarav Sharma', email: 'aarav.sharma@teamhub.in', phone: '+91 98450 11223', role: 'Senior Frontend Engineer', department: 'Engineering', status: 'Active', salary: 1850000, joinDate: '2021-04-12', location: 'Bengaluru' },
  { id: 'emp-002', name: 'Diya Patel', email: 'diya.patel@teamhub.in', phone: '+91 98250 44117', role: 'Product Designer', department: 'Design', status: 'Active', salary: 1250000, joinDate: '2022-08-01', location: 'Ahmedabad' },
  { id: 'emp-003', name: 'Rohan Mehta', email: 'rohan.mehta@teamhub.in', phone: '+91 90210 77832', role: 'Backend Engineer', department: 'Engineering', status: 'Active', salary: 1420000, joinDate: '2020-01-15', location: 'Pune' },
  { id: 'emp-004', name: 'Ananya Iyer', email: 'ananya.iyer@teamhub.in', phone: '+91 98400 55231', role: 'Product Manager', department: 'Product', status: 'On Leave', salary: 2100000, joinDate: '2019-06-24', location: 'Chennai' },
  { id: 'emp-005', name: 'Kabir Singh', email: 'kabir.singh@teamhub.in', phone: '+91 98110 90876', role: 'Account Executive', department: 'Sales', status: 'Active', salary: 980000, joinDate: '2023-02-06', location: 'New Delhi' },
  { id: 'emp-006', name: 'Meera Nair', email: 'meera.nair@teamhub.in', phone: '+91 94470 32109', role: 'Content Lead', department: 'Marketing', status: 'Active', salary: 1180000, joinDate: '2021-11-18', location: 'Kochi' },
  { id: 'emp-007', name: 'Arjun Reddy', email: 'arjun.reddy@teamhub.in', phone: '+91 90000 66541', role: 'DevOps Engineer', department: 'Engineering', status: 'Inactive', salary: 1560000, joinDate: '2018-09-03', location: 'Hyderabad' },
  { id: 'emp-008', name: 'Sneha Kulkarni', email: 'sneha.kulkarni@teamhub.in', phone: '+91 98200 12874', role: 'HR Partner', department: 'People Ops', status: 'Active', salary: 890000, joinDate: '2022-03-21', location: 'Mumbai' },
  { id: 'emp-009', name: 'Vikram Desai', email: 'vikram.desai@teamhub.in', phone: '+91 99250 40318', role: 'Financial Analyst', department: 'Finance', status: 'Active', salary: 1020000, joinDate: '2020-07-13', location: 'Surat' },
  { id: 'emp-010', name: 'Ishita Bose', email: 'ishita.bose@teamhub.in', phone: '+91 98300 71160', role: 'UX Researcher', department: 'Design', status: 'On Leave', salary: 1340000, joinDate: '2022-10-10', location: 'Kolkata' },
  { id: 'emp-011', name: 'Aditya Verma', email: 'aditya.verma@teamhub.in', phone: '+91 94140 28765', role: 'Mobile Engineer', department: 'Engineering', status: 'Active', salary: 1320000, joinDate: '2023-05-29', location: 'Jaipur' },
  { id: 'emp-012', name: 'Priya Menon', email: 'priya.menon@teamhub.in', phone: '+91 98450 60932', role: 'Sales Manager', department: 'Sales', status: 'Active', salary: 1680000, joinDate: '2019-12-02', location: 'Bengaluru' },
  { id: 'emp-013', name: 'Karan Joshi', email: 'karan.joshi@teamhub.in', phone: '+91 93000 54718', role: 'Growth Marketer', department: 'Marketing', status: 'Active', salary: 940000, joinDate: '2024-01-08', location: 'Indore' },
  { id: 'emp-014', name: 'Nisha Gupta', email: 'nisha.gupta@teamhub.in', phone: '+91 95550 31142', role: 'Associate Product Manager', department: 'Product', status: 'Active', salary: 1080000, joinDate: '2024-06-17', location: 'Lucknow' },
]
