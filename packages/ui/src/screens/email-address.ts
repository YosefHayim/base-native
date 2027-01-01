// Only the shape. Whether the mailbox exists is known once a message arrives.
export function hasEmailShape(typedEmail: string) {
  const email = typedEmail.trim()
  const parts = email.split('@')
  const [mailbox, ending] = parts

  if (parts.length != 2 || !mailbox || !ending) {
    return false
  }

  // "mail.co.il" has three parts, and "mail..com" has an empty one.
  const endingParts = ending.split('.')
  const isEndingWhole = endingParts.length > 1 && !endingParts.includes('')

  return isEndingWhole && !email.includes(' ')
}
