/**
 * Profile image / avatar placeholder for sample FoodCircle users.
 */
export default function UserAvatar({
  fullName = 'FoodCircle User',
  imageUrl = '',
  avatarBg = 'bg-brand-primary text-white',
  sizeClass = 'h-10 w-10 text-xs',
}) {
  const cleanName = fullName.replace(/\s*\(Demo\)\s*/i, '').trim()
  const initials = cleanName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={`${cleanName} profile`}
        className={`${sizeClass} shrink-0 rounded-full object-cover ring-2 ring-brand-border`}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex ${sizeClass} shrink-0 items-center justify-center rounded-full font-bold shadow-xs ${avatarBg}`}
    >
      {initials || 'FC'}
    </span>
  )
}
