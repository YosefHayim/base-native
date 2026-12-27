import { IncomingCallScreen } from 'base-native/incoming-call-screen'
import { ScreenButton } from 'base-native/screen-button'
import { ScreenFrame } from 'base-native/screen-frame'
import { useState } from 'react'

import copy from '@/copy/incoming-call-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { exampleApp, waitLikeANetwork } from '@/docs/example-app'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { IncomingCallScreenPreview } from './incoming-call-screen-preview'

export function IncomingCallScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/incoming-call-screen"
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('IncomingCallWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <NoaCalls />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <IncomingCallScreenPreview />
    </ComponentPage>
  )
}

type CallEnd = 'accepted' | 'declined'

// She calls again as often as somebody likes.
function NoaCalls() {
  const [callEnd, setCallEnd] = useState<CallEnd | null>(null)

  function callAgain() {
    setCallEnd(null)
  }

  if (callEnd == null) {
    return (
      <IncomingCallScreen
        callId="noa-calls"
        note={copy.note}
        person={{ name: copy.person }}
        onAccept={async function accept() {
          await waitLikeANetwork()
          setCallEnd('accepted')
        }}
        onClose={function close() {
          setCallEnd('declined')
        }}
        onDecline={function decline() {
          setCallEnd('declined')
        }}
        onReply={exampleApp.saysYes}
        onSilence={exampleApp.opensAnotherScreen}
      />
    )
  }

  const footer = <ScreenButton label={copy.again} onPress={callAgain} />

  if (callEnd == 'declined') {
    return <ScreenFrame footer={footer} title={copy.declinedTitle} />
  }

  return (
    <ScreenFrame
      footer={footer}
      line={copy.acceptedLine}
      title={copy.acceptedTitle}
    />
  )
}
