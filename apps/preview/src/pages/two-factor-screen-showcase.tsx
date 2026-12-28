import copy from '@/copy/two-factor-screen.json'
import { ScreenPhone } from '@/docs/screen-phone'
import { TwoFactorExample } from '@/docs/two-factor-example'

export function TwoFactorScreenShowcase() {
  return (
    <ScreenPhone hint={copy.hint}>
      <TwoFactorExample />
    </ScreenPhone>
  )
}
