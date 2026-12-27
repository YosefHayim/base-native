import { StyleSheet, View } from 'react-native'
import { useDesign } from 'touchmade/design-provider'
import { IncomingCallScreen } from 'touchmade/incoming-call-screen'

import { FULL_PHONE_INSETS, PhoneStage } from '@/docs/phone-stage'

import { noa } from './people'
import { Portrait } from './portrait'

// The screen has no place for a drawing of your own yet, so it lies exactly
// over the face that the screen draws from the name.
const FACE_SIDE = 128
const FACE_TOP = 341

function doNothing() {}

interface IncomingCallProps {
  isDark: boolean
}

export function IncomingCall({ isDark }: IncomingCallProps) {
  const design = useDesign()

  return (
    <PhoneStage device="iphone" hasLightSigns={isDark} isFull={true}>
      <IncomingCallScreen
        callId="noa-calls"
        insets={FULL_PHONE_INSETS}
        note="Second call today"
        person={{ name: 'Noa Levi' }}
        onAccept={doNothing}
        onDecline={doNothing}
        onReply={doNothing}
        onSilence={doNothing}
      />
      <View style={[looks.face, { borderColor: design.background }]}>
        <Portrait blinks={true} person={noa} side={FACE_SIDE - 6} />
      </View>
    </PhoneStage>
  )
}

const looks = StyleSheet.create({
  face: {
    position: 'absolute',
    top: FACE_TOP,
    alignSelf: 'center',
    width: FACE_SIDE,
    height: FACE_SIDE,
    pointerEvents: 'none',
    overflow: 'hidden',
    borderRadius: FACE_SIDE / 2,
    borderWidth: 3,
  },
})
