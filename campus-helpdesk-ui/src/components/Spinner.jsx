export default function Spinner() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <div className="relative w-8 h-8">
        <div className="absolute inset-0 rounded-full border-2 border-gray-200" />
        <div className="absolute inset-0 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: 'var(--accent) transparent transparent transparent' }} />
      </div>
      <p className="text-sm" style={{ color: 'var(--text-3)' }}>Loading…</p>
    </div>
  )
}
