import { IncomingCallScreen } from 'touchmade/incoming-call-screen'

import copy from '@/copy/incoming-call-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import {
  noaCalling,
  YouAtHome,
} from '@/docs/example-apps/call-pictures-example'
import { exampleApp } from '@/docs/example-apps/example-app'
import { FULL_PHONE_INSETS } from '@/docs/stages/phone-stage'
import type { ScreenStep } from '@/docs/stages/played-screen'

const silence: ScreenStep[] = [{ press: 'Silence' }]
const writeMessage: ScreenStep[] = [{ press: 'Message' }]
const sendMessage: ScreenStep[] = [
  { press: 'Message' },
  { press: "I'll call you in 10 minutes" },
]
const accept: ScreenStep[] = [{ press: 'Accept' }]

const { states } = copy

export function IncomingCallScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState
        hasLightSigns={true}
        isFull={true}
        line={states.videoLine}
        name={states.video}
      >
        <IncomingCallScreen
          callId="noa-calls"
          insets={FULL_PHONE_INSETS}
          kind="video"
          person={noaCalling}
          picture={<YouAtHome />}
          onAccept={exampleApp.neverAnswers}
          onDecline={exampleApp.opensAnotherScreen}
          onReply={exampleApp.saysYes}
          onSilence={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState
        line={states.silencedLine}
        name={states.silenced}
        steps={silence}
      >
        <VoiceCall />
      </ScreenState>
      <ScreenState
        line={states.replyLine}
        name={states.reply}
        steps={writeMessage}
      >
        <VoiceCall />
      </ScreenState>
      <ScreenState
        line={states.sentLine}
        name={states.sent}
        steps={sendMessage}
      >
        <VoiceCall />
      </ScreenState>
      <ScreenState line={states.failedLine} name={states.failed} steps={accept}>
        <VoiceCall />
      </ScreenState>
      <ScreenState line={states.missedLine} name={states.missed}>
        <VoiceCall hasMissed={true} />
      </ScreenState>
    </ScreenStates>
  )
}

interface VoiceCallProps {
  hasMissed?: boolean
}

function VoiceCall({ hasMissed = false }: VoiceCallProps) {
  let status: 'ringing' | 'missed' = 'ringing'
  let note = copy.note

  if (hasMissed) {
    status = 'missed'
    note = copy.missedNote
  }

  return (
    <IncomingCallScreen
      callId="noa-calls"
      note={note}
      person={noaCalling}
      status={status}
      onAccept={exampleApp.losesConnection}
      onCallBack={exampleApp.opensAnotherScreen}
      onClose={exampleApp.opensAnotherScreen}
      onDecline={exampleApp.opensAnotherScreen}
      onReply={exampleApp.saysYes}
      onSilence={exampleApp.opensAnotherScreen}
    />
  )
}
