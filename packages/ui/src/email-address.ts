// Only the shape. Whether the mailbox exists is known once a message arrives.
export function hasEmailShape(typedEmail: string) {
  const email = typedEmail.trim()
  const parts = email.split('@')
  const [mailbox, ending] = parts

  if (parts.length != 2 || !mailbox || !ending) {
    return false
  }

  const hasDotInside =
    ending.includes('.') && !ending.startsWith('.') && !ending.endsWith('.')

  return hasDotInside && !email.includes(' ')
}
