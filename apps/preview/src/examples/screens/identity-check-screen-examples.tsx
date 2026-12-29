import type { IdentityReview } from 'touchmade/identity-check-screen'

import copy from '@/copy/identity-check-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import { IdentityCheckExample } from '@/docs/example-apps/identity-check-example'
import type { ScreenStep } from '@/docs/stages/played-screen'

const openCamera: ScreenStep[] = [
  { press: 'Continue' },
  { press: `${copy.documents.licence.name}, ${copy.documents.licence.line}` },
]

const takeFront: ScreenStep[] = [...openCamera, { press: 'Take the picture' }]
const useFront: ScreenStep[] = [...takeFront, { press: 'Use this picture' }]

const sendEverything: ScreenStep[] = [
  ...useFront,
  { press: 'Take the picture' },
  { press: 'Use this picture' },
  { press: 'Take the picture' },
  { press: 'Use this picture' },
  { press: 'Send 3 pictures' },
]

const expired: IdentityReview = {
  status: 'rejected',
  id: 'answer-1',
  problems: [{ step: 'document', reason: copy.answers.expired }],
}

export function IdentityCheckScreenExamples() {
  const { states } = copy

  return (
    <ScreenStates>
      <ScreenState
        line={states.cameraLine}
        name={states.camera}
        steps={openCamera}
      >
        <IdentityCheckExample />
      </ScreenState>
      <ScreenState
        line={states.checkLine}
        name={states.check}
        steps={takeFront}
      >
        <IdentityCheckExample />
      </ScreenState>
      <ScreenState line={states.backLine} name={states.back} steps={useFront}>
        <IdentityCheckExample />
      </ScreenState>
      <ScreenState
        line={states.blockedLine}
        name={states.blocked}
        steps={openCamera}
      >
        <IdentityCheckExample cameraBlocked={true} />
      </ScreenState>
      <ScreenState
        line={states.sendingLine}
        name={states.sending}
        steps={sendEverything}
      >
        <IdentityCheckExample onSend={exampleApp.neverAnswers} />
      </ScreenState>
      <ScreenState
        line={states.offlineLine}
        name={states.offline}
        steps={sendEverything}
      >
        <IdentityCheckExample onSend={exampleApp.losesConnection} />
      </ScreenState>
      <ScreenState
        line={states.waitingLine}
        name={states.waiting}
        steps={sendEverything}
      >
        <IdentityCheckExample answersLater={false} />
      </ScreenState>
      <ScreenState
        line={states.rejectedLine}
        name={states.rejected}
        steps={sendEverything}
      >
        <IdentityCheckExample cutsFirstPicture={true} />
      </ScreenState>
      <ScreenState line={states.expiredLine} name={states.expired}>
        <IdentityCheckExample defaultReview={expired} />
      </ScreenState>
      <ScreenState
        line={states.acceptedLine}
        name={states.accepted}
        steps={sendEverything}
      >
        <IdentityCheckExample />
      </ScreenState>
    </ScreenStates>
  )
}
