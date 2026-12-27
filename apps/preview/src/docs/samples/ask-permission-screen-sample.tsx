import { AskPermissionScreen } from 'base-native/ask-permission-screen'

import copy from '@/copy/ask-permission-screen.json'
import { KilnWeek } from '@/pages/ask-permission-screen-preview'

import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

export function AskPermissionScreenSample() {
  return (
    <ScreenSample>
      <AskPermissionScreen
        example={<KilnWeek />}
        line={copy.notifications.line}
        permission="notifications"
        title={copy.notifications.title}
        onAllow={exampleApp.saysYes}
      />
    </ScreenSample>
  )
}
