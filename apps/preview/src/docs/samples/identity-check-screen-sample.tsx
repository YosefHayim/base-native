import copy from '@/copy/identity-check-screen.json'

import { IdentityCheckExample } from '../identity-check-example'
import { ScreenSample } from './screen-sample'

export function IdentityCheckScreenSample() {
  return (
    <ScreenSample>
      <IdentityCheckExample
        defaultReview={{ status: 'accepted', line: copy.answers.accepted }}
      />
    </ScreenSample>
  )
}
