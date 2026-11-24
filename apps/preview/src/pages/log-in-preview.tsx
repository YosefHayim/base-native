import { LogIn } from 'base-native/log-in'
import type { SocialPlatform } from 'base-native/social-button'

import copy from '@/copy/log-in.json'

interface LogInPreviewLink {
  name: string
  sublinks: readonly string[]
}

interface LogInPreviewSocial {
  label: string
  platform: SocialPlatform
}

const noSublinks: readonly string[] = []

const keelLinks: readonly LogInPreviewLink[] = [
  { name: copy.desk, sublinks: noSublinks },
  { name: copy.people, sublinks: noSublinks },
  { name: copy.billing, sublinks: noSublinks },
]

const socialChoices: readonly LogInPreviewSocial[] = [
  { platform: 'google', label: copy.googleLabel },
  { platform: 'apple', label: copy.appleLabel },
]

export function LogInPreview() {
  return (
    <LogIn
      closeMenuLabel={copy.closeMenu}
      confirmation={copy.confirmation}
      currentCaption={copy.currentCaption}
      emailLabel={copy.emailLabel}
      emailPlaceholder={copy.emailPlaceholder}
      heading={copy.heading}
      layout="header"
      links={keelLinks}
      menuLabel={copy.menu}
      orEmail={copy.orEmail}
      passwordLabel={copy.passwordLabel}
      passwordPlaceholder={copy.passwordPlaceholder}
      plateLine={copy.plateLine}
      primaryAction={copy.primaryAction}
      productName={copy.productName}
      secondaryAction={copy.secondaryAction}
      socialChoices={socialChoices}
      submitLabel={copy.submitLabel}
    />
  )
}
