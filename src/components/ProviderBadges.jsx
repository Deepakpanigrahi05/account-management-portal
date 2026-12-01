// Shows a user's sign-in methods as badges, e.g. [Google] [Email]
const LABELS = { local: 'Email', google: 'Google' }

export default function ProviderBadges({ providers }) {
  const list = providers || []
  if (list.length === 0) return <span className="muted">—</span>

  return (
    <span className="role-badges">
      {list.map((p) => (
        <span key={p} className={`badge badge-${p}`}>{LABELS[p] || p}</span>
      ))}
    </span>
  )
}
