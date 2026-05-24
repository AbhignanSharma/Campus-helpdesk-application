const CONFIG = {
  UNASSIGNED:      { label: 'Unassigned',   cls: 'bg-gray-100 text-gray-600' },
  ASSIGNED:        { label: 'Assigned',      cls: 'bg-blue-50 text-blue-600' },
  WORK_IN_PROGRESS:{ label: 'In Progress',   cls: 'bg-amber-50 text-amber-700' },
  CLOSED:          { label: 'Closed',        cls: 'bg-emerald-50 text-emerald-700' },
  REJECTED:        { label: 'Rejected',      cls: 'bg-red-50 text-red-600' },
}

export default function StatusBadge({ status }) {
  const { label, cls } = CONFIG[status] || { label: status, cls: 'bg-gray-100 text-gray-500' }
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
      {label}
    </span>
  )
}
