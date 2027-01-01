import { useEffect, useRef, useState } from 'react'
import {
  IdentityCheckScreen,
  type IdentityCheckWords,
  type IdentityDocument,
  type IdentityReview,
  type IdentityShot,
} from 'touchmade/identity-check-screen'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'
import type { ScreenAnswer } from 'touchmade/parts/use-screen-send'

import copy from '@/components/screens/identity-check-screen/words.json'

import { exampleApp } from './example-app'
import { IdentityScene } from './identity-check-scene'

export const identityDocuments: IdentityDocument[] = [
  { id: 'licence', kind: 'card', ...copy.documents.licence },
  { id: 'identity-card', kind: 'card', ...copy.documents.identityCard },
  { id: 'passport', kind: 'page', ...copy.documents.passport },
]

interface IdentityCheckExampleProps {
  // The first picture misses a corner and comes back, as it happens to people.
  cutsFirstPicture?: boolean
  defaultReview?: IdentityReview
  answersLater?: boolean
  cameraBlocked?: boolean
  onSend?: () => ScreenAnswer | Promise<ScreenAnswer>
  words?: Partial<IdentityCheckWords>
  insets?: ScreenInsets
}

// A bank that opens an account. Its camera and its checking team are drawn.
export function IdentityCheckExample({
  cutsFirstPicture = false,
  defaultReview,
  answersLater = true,
  cameraBlocked = false,
  onSend = exampleApp.saysYes,
  words,
  insets,
}: IdentityCheckExampleProps) {
  const [visitNumber, setVisitNumber] = useState(1)
  const [review, setReview] = useState(defaultReview)
  const [seenShot, setSeenShot] = useState<IdentityShot | null>(null)
  const [isCorrected, setIsCorrected] = useState(cutsFirstPicture == false)
  const answerTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(function forgetAnswerWithScreen() {
    return function forgetAnswer() {
      clearTimeout(answerTimer.current)
    }
  }, [])

  async function sendToBank() {
    const problem = await onSend()

    if (problem != null) {
      return problem
    }

    setReview({ status: 'waiting', line: copy.answers.waiting })
    setIsCorrected(true)

    if (answersLater) {
      answerTimer.current = setTimeout(answerLater, CHECKING_MILLISECONDS)
    }

    return undefined
  }

  function answerLater() {
    if (isCorrected) {
      setReview({ status: 'accepted', line: copy.answers.accepted })
      return
    }

    setReview({
      status: 'rejected',
      id: 'first-answer',
      line: copy.answers.rejected,
      problems: [{ step: 'front', reason: copy.answers.cutCorner }],
    })
  }

  function isCutNow(shot: IdentityShot) {
    return shot == 'front' && isCorrected == false
  }

  function showCamera(shot: IdentityShot, { kind }: IdentityDocument) {
    return (
      <ExampleCamera
        documentKind={kind}
        isCut={isCutNow(shot)}
        key={shot}
        shot={shot}
        onSee={setSeenShot}
      />
    )
  }

  async function takePicture(shot: IdentityShot, { kind }: IdentityDocument) {
    await waitForShutter()

    return {
      uri: `file:///pictures/${shot}.jpg`,
      view: (
        <IdentityScene documentKind={kind} isCut={isCutNow(shot)} shot={shot} />
      ),
    }
  }

  // The next person can try it from the start.
  function startOver() {
    setIsCorrected(cutsFirstPicture == false)
    setReview(undefined)
    setVisitNumber(visitNumber + 1)
  }

  let hint: string | undefined

  if (seenShot == 'front' && isCorrected == false) {
    hint = copy.hints.cut
  } else if (seenShot != null) {
    hint = copy.hints.good
  }

  return (
    <IdentityCheckScreen
      camera={showCamera}
      cameraBlocked={cameraBlocked}
      defaultDocumentId="licence"
      documents={identityDocuments}
      hint={hint}
      inFrame={hint == copy.hints.good}
      insets={insets}
      key={visitNumber}
      pictureUse={copy.pictureUse}
      reason={copy.reason}
      review={review}
      words={words}
      onBack={exampleApp.opensAnotherScreen}
      onDone={startOver}
      onHelp={exampleApp.opensAnotherScreen}
      onOpenSettings={exampleApp.opensAnotherScreen}
      onPrivacy={exampleApp.opensAnotherScreen}
      onSend={sendToBank}
      onTakePicture={takePicture}
    />
  )
}

interface ExampleCameraProps {
  shot: IdentityShot
  documentKind: IdentityDocument['kind']
  isCut: boolean
  onSee: (shot: IdentityShot | null) => void
}

// Needs a moment until it sees what is in front of it, like a real one.
function ExampleCamera({
  shot,
  documentKind,
  isCut,
  onSee,
}: ExampleCameraProps) {
  useEffect(
    function lookForAMoment() {
      onSee(null)

      const timer = setTimeout(onSee, SEEING_MILLISECONDS, shot)

      return function stopLooking() {
        clearTimeout(timer)
      }
    },
    [onSee, shot],
  )

  return <IdentityScene documentKind={documentKind} isCut={isCut} shot={shot} />
}

async function waitForShutter() {
  await new Promise(function wait(finish) {
    setTimeout(finish, SHUTTER_MILLISECONDS)
  })
}

const SEEING_MILLISECONDS = 1900
const SHUTTER_MILLISECONDS = 260
const CHECKING_MILLISECONDS = 4200
