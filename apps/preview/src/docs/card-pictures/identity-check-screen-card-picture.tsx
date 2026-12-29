import copy from '@/copy/identity-check-screen.json'

import { IdentityCheckExample } from '../identity-check-example'
import { ScreenCardPicture } from './screen-card-picture'

export function IdentityCheckScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <IdentityCheckExample
        defaultReview={{ status: 'accepted', line: copy.answers.accepted }}
      />
    </ScreenCardPicture>
  )
}
