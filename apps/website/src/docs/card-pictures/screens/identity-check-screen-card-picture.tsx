import copy from '@/copy/identity-check-screen.json'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { IdentityCheckExample } from '@/docs/example-apps/identity-check-example'

export function IdentityCheckScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <IdentityCheckExample
        defaultReview={{ status: 'accepted', line: copy.answers.accepted }}
      />
    </ScreenCardPicture>
  )
}
