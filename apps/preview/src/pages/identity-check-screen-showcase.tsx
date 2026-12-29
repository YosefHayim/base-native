import copy from '@/copy/identity-check-screen.json'
import { IdentityCheckExample } from '@/docs/identity-check-example'
import { ScreenPhone } from '@/docs/screen-phone'

export function IdentityCheckScreenShowcase() {
  return (
    <ScreenPhone hint={copy.hint}>
      <IdentityCheckExample cutsFirstPicture={true} />
    </ScreenPhone>
  )
}
