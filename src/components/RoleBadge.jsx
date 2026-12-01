// Shows a user's role as a badge.
// Admins see only "ADMIN"; everyone else sees their roles without the "ROLE_" prefix (e.g. "USER").
export default function RoleBadge({ roles }) {
  const list = roles || []   // roles can be missing for very old users
  const names = list.includes('ROLE_ADMIN')
    ? ['ADMIN']
    : list.map((role) => role.replace(/^ROLE_/, ''))

  if (names.length === 0) return <span className="muted">—</span>

  return (
    <span className="role-badges">
      {names.map((name) => (
        <span key={name} className={`badge badge-role badge-role-${name.toLowerCase()}`}>{name}</span>
      ))}
    </span>
  )
}
