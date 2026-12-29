import { AskPermissionScreen } from 'touchmade/ask-permission-screen'

import copy from '@/copy/ask-permission-screen.json'
import { KilnWeek } from '@/pages/ask-permission-screen-examples'

import { exampleApp } from '../example-app'
import { ScreenCardPicture } from './screen-card-picture'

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
