import copy from '@/copy/identity-check-screen.json'
import { IdentityCheckExample } from '@/docs/example-apps/identity-check-example'
import { ScreenPhone } from '@/docs/stages/screen-phone'

export function IdentityCheckScreenShowcase() {
  return (
    <ScreenPhone hint={copy.hint}>
      <IdentityCheckExample cutsFirstPicture={true} />
    </ScreenPhone>
  )
}
