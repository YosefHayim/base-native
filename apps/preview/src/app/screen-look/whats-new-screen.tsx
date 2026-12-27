import { Dial } from 'base-native/dial'
import {
  type WhatsNewChange,
  WhatsNewScreen,
} from 'base-native/whats-new-screen'
import { useLocalSearchParams } from 'expo-router'

import copy from '@/copy/whats-new-screen.json'
import { PhoneStage } from '@/docs/phone-stage'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

function ignorePress() {}

const changes: WhatsNewChange[] = [
  {
    ...copy.changes.heat,
    sign: 'flame',
    picture: (
      <Dial
        defaultValue={1240}
        label={copy.changes.heat.dialLabel}
        max={1300}
        min={600}
        size="sm"
        step={5}
      />
    ),
  },
  { ...copy.changes.share, sign: 'send', onTry: ignorePress },
  { ...copy.changes.quiet, sign: 'moon', onTry: ignorePress },
]

export default function WhatsNewScreenRoute() {
  const { phone } = useLocalSearchParams<{ phone?: string }>()

  if (phone != null) {
    return (
      <PhoneStage device="iphone">
        <WhatsNewScreen
          changes={changes}
          version={copy.version}
          onDone={ignorePress}
        />
      </PhoneStage>
    )
  }

  return (
    <WhatsNewScreen
      changes={changes}
      insets={{ top: 47, bottom: 18 }}
      version={copy.version}
      onDone={ignorePress}
    />
  )
}
