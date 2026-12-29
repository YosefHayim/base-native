import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  BackHandler,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import {
  type ScreenAnswer,
  type ScreenProblem,
  useScreenSend,
} from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { IdentityCapture } from './identity-check-capture'
import { PictureCover } from './identity-check-cover'
import {
  AnswerPage,
  DocumentPage,
  type IdentityPictureUse,
  ReadyPage,
  WhyPage,
} from './identity-check-pages'
import type { FramedPicture, IdentityPicture } from './identity-check-piece'
import {
  findNextShot,
  findReason,
  type IdentityDocument,
  type IdentityReview,
  type IdentityShot,
  listShotsToTake,
  writeReviewKey,
} from './identity-check-rules'
import {
  englishIdentityCheckWords,
  type IdentityCheckWords,
} from './identity-check-screen-words'
import type { ScreenInsets } from './screen-frame'
import { useIdentityPictures } from './use-identity-pictures'

export type { IdentityPictureUse } from './identity-check-pages'
export type { IdentityPicture } from './identity-check-piece'
export type {
  IdentityDocument,
  IdentityProblem,
  IdentityReview,
  IdentityShot,
} from './identity-check-rules'
export type { IdentityCheckWords } from './identity-check-screen-words'

export interface SentIdentity {
  documentId: string
  // Where the pictures are. After a no, only the ones that were taken again.
  pictures: Partial<Record<IdentityShot, string>>
}

interface IdentityCheckScreenProps {
  // Why your app asks: "The law wants us to know who opens an account".
  reason: string
  pictureUse: IdentityPictureUse
  onPrivacy?: (() => void) | undefined
  documents: readonly IdentityDocument[]
  // Which one was sent, for somebody who comes back to an answer.
  defaultDocumentId?: string
  // The camera of your app. It fills the picture behind the frame.
  camera: (shot: IdentityShot, document: IdentityDocument) => ReactNode
  // Give back where the picture is, or what is wrong with it.
  onTakePicture: (
    shot: IdentityShot,
    document: IdentityDocument,
  ) => Promise<IdentityPicture | ScreenProblem>
  // What your camera sees right now: "Move a little closer".
  hint?: string | undefined
  // Your camera sees all of it, and the frame turns solid.
  inFrame?: boolean
  cameraBlocked?: boolean
  onOpenSettings?: (() => void) | undefined
  // Answer once they arrived. After that the files are given back.
  onSend: (identity: SentIdentity) => ScreenAnswer | Promise<ScreenAnswer>
  // Delete these files. They were taken again, sent, or somebody left. The
  // screen itself stores nothing and deletes nothing.
  onPicturesUnneeded?: ((uris: string[]) => void) | undefined
  // The answer of the people or the service that check, whenever it comes.
  review?: IdentityReview | undefined
  onDone?: (() => void) | undefined
  onHelp?: (() => void) | undefined
  // Leaves the screen.
  onBack?: (() => void) | undefined
  words?: Partial<IdentityCheckWords> | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

type IdentityStep = 'why' | 'document' | 'camera' | 'ready' | 'answer'

const NO_INSETS: ScreenInsets = { top: 0, bottom: 0 }
const JUST_SENT: IdentityReview = { status: 'waiting' }
const SHORT_PHONE_HEIGHT = 700

export function IdentityCheckScreen({
  reason,
  pictureUse,
  onPrivacy,
  documents,
  defaultDocumentId,
  camera,
  onTakePicture,
  hint,
  inFrame = false,
  cameraBlocked = false,
  onOpenSettings,
  onSend,
  onPicturesUnneeded,
  review,
  onDone,
  onHelp,
  onBack,
  words: ownWords,
  insets = NO_INSETS,
  style,
}: IdentityCheckScreenProps) {
  const words = useWords(
    'identityCheckScreen',
    englishIdentityCheckWords,
    ownWords,
  )
  const [step, setStep] = useState(function startStep() {
    return findFirstStep(review)
  })
  const [isShort, setIsShort] = useState(false)
  const [movement, setMovement] = useState<EntrancePreset>('none')
  const [documentId, setDocumentId] = useState(defaultDocumentId)
  const [shots, setShots] = useState<readonly IdentityShot[]>([])
  const [shot, setShot] = useState<IdentityShot>('front')
  const { pictures, setPictures, giveBack, keepWhile } =
    useIdentityPictures(onPicturesUnneeded)
  const { isSending, problem, send, clearProblem } = useScreenSend(
    words.sendingFailed,
  )

  const document = findDocument(documents, documentId)
  const reviewKey = writeReviewKey(review)
  const [knownReviewKey, setKnownReviewKey] = useState(reviewKey)
  const latestReviewKey = useRef(reviewKey)
  // The answer that was there when the new pictures were sent. It is about the
  // old ones, so it no longer counts.
  const [oldReviewKey, setOldReviewKey] = useState<string | null>(null)
  let shownReview = review ?? JUST_SENT

  if (oldReviewKey == reviewKey) {
    shownReview = JUST_SENT
  }

  // A new answer shows itself, wherever the person is.
  if (reviewKey != knownReviewKey) {
    setKnownReviewKey(reviewKey)
    setOldReviewKey(null)

    if (review != null) {
      setMovement('fade')
      setStep('answer')
    }

    if (review != null && isSending == false) {
      setPictures({})
    }
  }

  useEffect(
    function rememberReview() {
      latestReviewKey.current = reviewKey
    },
    [reviewKey],
  )

  useEffect(function listenToAndroidBack() {
    if (Platform.OS != 'android') {
      return
    }

    const listener = BackHandler.addEventListener(
      'hardwareBackPress',
      goBackInside,
    )

    return function stopListening() {
      listener.remove()
    }
  })

  function rememberHeight({ nativeEvent }: LayoutChangeEvent) {
    setIsShort(nativeEvent.layout.height < SHORT_PHONE_HEIGHT)
  }

  function goTo(nextStep: IdentityStep, nextMovement: EntrancePreset) {
    clearProblem()
    setMovement(nextMovement)
    setStep(nextStep)
  }

  function openCamera(nextDocument: IdentityDocument) {
    const nextShots = listShotsToTake({ document: nextDocument, review })

    setShots(nextShots)
    setShot(nextShots[0] ?? 'front')
    goTo('camera', 'slide-end')
  }

  function start() {
    if (documents.length == 1 && document != null) {
      openCamera(document)
      return
    }

    goTo('document', 'slide-end')
  }

  function chooseDocument(nextDocument: IdentityDocument) {
    // Pictures of one document say nothing about another one.
    if (nextDocument.id != documentId) {
      setPictures({ selfie: pictures.selfie })
    }

    setDocumentId(nextDocument.id)
    openCamera(nextDocument)
  }

  function startAgain() {
    const needsNewDocument = findReason(review, 'document') != null

    setPictures({})

    if (needsNewDocument || document == null) {
      goTo('document', 'slide-end')
      return
    }

    openCamera(document)
  }

  function rememberPicture(framed: FramedPicture) {
    setPictures({ ...pictures, [shot]: framed })
  }

  function dropLatePicture({ uri }: IdentityPicture) {
    giveBack([uri])
  }

  function forgetPicture() {
    setPictures({ ...pictures, [shot]: undefined })
  }

  function goToNextShot() {
    const takenShots = shots.filter(function isTaken(neededShot) {
      return pictures[neededShot] != null
    })
    const nextShot = findNextShot({ shots, shot, takenShots })

    if (nextShot == null) {
      goTo('ready', 'fade')
      return
    }

    setShot(nextShot)
  }

  function lookAtPicture(chosenShot: IdentityShot) {
    setShot(chosenShot)
    goTo('camera', 'fade')
  }

  function sendPictures() {
    if (document == null) {
      return
    }

    const sentPictures: SentIdentity['pictures'] = {}

    for (const neededShot of shots) {
      const framed = pictures[neededShot]

      if (framed != null) {
        sentPictures[neededShot] = framed.picture.uri
      }
    }

    const identity = { documentId: document.id, pictures: sentPictures }

    send(async function giveToApp() {
      const foundProblem = await keepWhile(async function upload() {
        return onSend(identity)
      })

      if (foundProblem != null) {
        return foundProblem
      }

      // The app may have a newer answer already.
      if (latestReviewKey.current == reviewKey) {
        setOldReviewKey(reviewKey)
      }

      setPictures({})
      setMovement('fade')
      setStep('answer')

      return undefined
    })
  }

  function leaveCamera() {
    const earlierShot = shots[shots.indexOf(shot) - 1]

    if (earlierShot != null) {
      setShot(earlierShot)
      return
    }

    if (documents.length > 1) {
      goTo('document', 'slide-start')
      return
    }

    leaveDocuments()
  }

  function leaveDocuments() {
    goTo(findFirstStep(review), 'slide-start')
  }

  // False when there is no earlier step inside this screen.
  function goBackInside(): boolean {
    if (isSending) {
      return true
    }

    switch (step) {
      case 'document':
        leaveDocuments()
        return true

      case 'camera':
        leaveCamera()
        return true

      case 'ready':
        goTo('camera', 'fade')
        return true

      default:
        return false
    }
  }

  const pageProps = { words, insets, movement }

  function pickPage(): ReactNode {
    if (step == 'answer') {
      return (
        <AnswerPage
          {...pageProps}
          document={document}
          review={shownReview}
          onBack={onBack}
          onDone={onDone}
          onHelp={onHelp}
          onStartAgain={startAgain}
        />
      )
    }

    if (step == 'camera' && document != null) {
      return (
        <Entrance key="camera" preset={movement} style={looks.whole}>
          <IdentityCapture
            camera={camera}
            cameraBlocked={cameraBlocked}
            document={document}
            hint={hint}
            inFrame={inFrame}
            insets={insets}
            pictures={pictures}
            reason={findReason(review, shot)}
            shot={shot}
            shots={shots}
            words={words}
            onBack={goBackInside}
            onForget={forgetPicture}
            onLatePicture={dropLatePicture}
            onOpenSettings={onOpenSettings}
            onTaken={rememberPicture}
            onTakePicture={onTakePicture}
            onUse={goToNextShot}
          />
        </Entrance>
      )
    }

    if (step == 'ready' && document != null) {
      return (
        <ReadyPage
          {...pageProps}
          document={document}
          isSending={isSending}
          pictures={pictures}
          problem={problem?.message}
          shots={shots}
          onBack={goBackInside}
          onChoose={lookAtPicture}
          onSend={sendPictures}
        />
      )
    }

    if (step == 'document') {
      return (
        <DocumentPage
          {...pageProps}
          documents={documents}
          onBack={goBackInside}
          onChoose={chooseDocument}
        />
      )
    }

    return (
      <WhyPage
        {...pageProps}
        documents={documents}
        isShort={isShort}
        pictureUse={pictureUse}
        reason={reason}
        onBack={onBack}
        onPrivacy={onPrivacy}
        onStart={start}
      />
    )
  }

  return (
    <View style={[looks.whole, style]} onLayout={rememberHeight}>
      {pickPage()}
      <PictureCover />
    </View>
  )
}

function findFirstStep(review: IdentityReview | undefined): IdentityStep {
  if (review == null) {
    return 'why'
  }

  return 'answer'
}

// With only one document there is nothing to choose.
function findDocument(
  documents: readonly IdentityDocument[],
  documentId: string | undefined,
): IdentityDocument | undefined {
  if (documents.length == 1) {
    return documents[0]
  }

  return documents.find(function hasSameId({ id }) {
    return id == documentId
  })
}

const looks = StyleSheet.create({
  whole: {
    flex: 1,
  },
})
