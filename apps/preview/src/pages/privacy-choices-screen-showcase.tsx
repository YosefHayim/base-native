import copy from '@/copy/privacy-choices-screen.json'
import { PrivacyChoicesExample } from '@/docs/privacy-choices-example'
import { ScreenPhone } from '@/docs/screen-phone'

export function PrivacyChoicesScreenShowcase() {
  return (
    <ScreenPhone hint={copy.hint}>
      <PrivacyChoicesExample />
    </ScreenPhone>
  )
}
