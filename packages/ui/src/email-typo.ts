interface EmailDomainTypo {
  typed: string
  meant: string
}

// Never add the beginning of a right domain, such as gmail.co. People would see
// the hint while they are still typing.
const EMAIL_DOMAIN_TYPOS: readonly EmailDomainTypo[] = [
  { typed: 'gmial.com', meant: 'gmail.com' },
  { typed: 'gmai.com', meant: 'gmail.com' },
  { typed: 'gmal.com', meant: 'gmail.com' },
  { typed: 'gamil.com', meant: 'gmail.com' },
  { typed: 'gnail.com', meant: 'gmail.com' },
  { typed: 'gmail.con', meant: 'gmail.com' },
  { typed: 'gmail.cm', meant: 'gmail.com' },
  { typed: 'gmail.om', meant: 'gmail.com' },
  { typed: 'hotmial.com', meant: 'hotmail.com' },
  { typed: 'hotmal.com', meant: 'hotmail.com' },
  { typed: 'hotmail.con', meant: 'hotmail.com' },
  { typed: 'outlok.com', meant: 'outlook.com' },
  { typed: 'outloook.com', meant: 'outlook.com' },
  { typed: 'outlook.con', meant: 'outlook.com' },
  { typed: 'yaho.com', meant: 'yahoo.com' },
  { typed: 'yahooo.com', meant: 'yahoo.com' },
  { typed: 'yahoo.con', meant: 'yahoo.com' },
  { typed: 'iclod.com', meant: 'icloud.com' },
  { typed: 'icoud.com', meant: 'icloud.com' },
  { typed: 'icloud.con', meant: 'icloud.com' },
]

// The address the person most likely meant, or null when nothing looks mistyped.
export function suggestEmail(email: string): string | null {
  const [name, domain] = email.trim().split('@')

  if (name == null || name == '' || domain == null) {
    return null
  }

  const foundTypo = EMAIL_DOMAIN_TYPOS.find(function isTypedDomain(typo) {
    return typo.typed == domain.toLowerCase()
  })

  if (foundTypo == null) {
    return null
  }

  return `${name}@${foundTypo.meant}`
}
