import { IdentityCheckExample } from '@/docs/example-apps/identity-check-example'
import { ScreenPhone } from '@/docs/stages/screen-phone'
import copy from './words.json'

export function IdentityCheckScreenShowcase() {
  return (
    <ScreenPhone hint={copy.hint}>
      <IdentityCheckExample cutsFirstPicture={true} />
    </ScreenPhone>
  )
}
