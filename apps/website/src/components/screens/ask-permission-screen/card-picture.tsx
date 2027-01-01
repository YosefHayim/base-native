import { AskPermissionScreen } from 'touchmade/ask-permission-screen'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'
import { exampleApp } from '@/docs/example-apps/example-app'
import { KilnWeek } from './examples'
import copy from './words.json'

export function AskPermissionScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <AskPermissionScreen
        example={<KilnWeek />}
        line={copy.notifications.line}
        permission="notifications"
        title={copy.notifications.title}
        onAllow={exampleApp.saysYes}
      />
    </ScreenCardPicture>
  )
}
