export function getUserInitials(name, fallback = 'TF') {
  if (!name?.trim()) return fallback;
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function getFirstName(name, fallback = 'User') {
  if (!name?.trim()) return fallback;
  return name.trim().split(/\s+/)[0];
}
