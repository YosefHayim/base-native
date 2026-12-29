import { CallScreen } from 'touchmade/call-screen'

import copy from '@/copy/incoming-call-screen.json'
import {
  NoaInHerStudio,
  YouAtHome,
} from '@/docs/example-apps/call-pictures-example'
import { exampleApp } from '@/docs/example-apps/example-app'
import { FULL_PHONE_INSETS, PhoneStage } from '@/docs/stages/phone-stage'

import { ROW_PHONE_WIDTH } from './row-phone'

export function CallPhone() {
  return (
    <PhoneStage
      device="iphone"
      hasLightSigns={true}
      isFull={true}
      width={ROW_PHONE_WIDTH}
    >
      <CallScreen
        insets={FULL_PHONE_INSETS}
        person={{ name: copy.person }}
        theirVideo={<NoaInHerStudio />}
        yourVideo={<YouAtHome />}
        onEnd={exampleApp.opensAnotherScreen}
        onFlipCamera={exampleApp.opensAnotherScreen}
      />
    </PhoneStage>
  )
}
