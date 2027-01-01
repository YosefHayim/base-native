import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { PrivacyChoicesExample } from '@/docs/example-apps/privacy-choices-example'

export function PrivacyChoicesScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <PrivacyChoicesExample cameBack={true} />
    </ScreenCardPicture>
  )
}
