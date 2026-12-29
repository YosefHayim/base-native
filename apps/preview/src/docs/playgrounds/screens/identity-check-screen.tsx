import {
  IdentityCheckScreen,
  type IdentityDocument,
  type IdentityShot,
} from 'touchmade/identity-check-screen'

import copy from '@/copy/identity-check-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { IdentityScene } from '@/docs/example-apps/identity-check-scene'
import {
  createPlayground,
  runsLine,
} from '@/docs/playground-section/playground'
import en from '@/en.json'

const refusePictures = exampleApp.saysNo({ message: copy.sendRefused })

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

const licence: IdentityDocument = {
  id: 'licence',
  kind: 'card',
  name: copy.documents.licence.name,
}

const documents: IdentityDocument[] = [
  licence,
  { id: 'passport', kind: 'page', name: copy.documents.passport.name },
]

function showCamera(
  shot: IdentityShot = 'front',
  document: IdentityDocument = licence,
) {
  return <IdentityScene documentKind={document.kind} shot={shot} />
}

async function takePicture(
  shot: IdentityShot = 'front',
  document: IdentityDocument = licence,
) {
  return { uri: `${shot}.jpg`, view: showCamera(shot, document) }
}

async function failToTakePicture() {
  return { message: copy.blurred }
}

// The code under the phone can't bring a camera, so it says where yours goes.
runsLine(showCamera, {
  handlerName: 'showCamera',
  line: 'return null // Your camera, such as CameraView of expo-camera',
  uses: IdentityCheckScreen,
})

runsLine(takePicture, {
  handlerName: 'takePicture',
  line: "return Promise.resolve({ uri: 'file:///picture.jpg' })",
  uses: IdentityCheckScreen,
})

runsLine(failToTakePicture, {
  handlerName: 'takePicture',
  line: `return Promise.resolve({ message: '${copy.blurred}' })`,
  uses: IdentityCheckScreen,
})

export const identityCheckScreenPlayground = createPlayground({
  control: IdentityCheckScreen,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/identity-check-screen': { IdentityCheckScreen },
  },
  isScreen: true,
  start: (
    <IdentityCheckScreen
      camera={showCamera}
      documents={documents}
      pictureUse={copy.pictureUse}
      reason={copy.reason}
      onDone={exampleApp.opensAnotherScreen}
      onHelp={exampleApp.opensAnotherScreen}
      onOpenSettings={exampleApp.opensAnotherScreen}
      onPrivacy={exampleApp.opensAnotherScreen}
      onSend={exampleApp.saysYes}
      onTakePicture={takePicture}
    />
  ),
  leavesOut: ['camera', 'documents', 'pictureUse', 'defaultDocumentId'],
  kinds: {
    onTakePicture: {
      type: 'examples',
      examples: {
        [en.answerWorks]: takePicture,
        [en.answerWrong]: failToTakePicture,
      },
    },
    onSend: { type: 'examples', examples: listAnswers(refusePictures) },
    hint: { type: 'words' },
    review: {
      type: 'examples',
      examples: {
        [copy.playground.none]: undefined,
        [copy.playground.waiting]: {
          status: 'waiting',
          line: copy.answers.waiting,
        },
        [copy.playground.accepted]: {
          status: 'accepted',
          line: copy.answers.accepted,
        },
        [copy.playground.oneAgain]: {
          status: 'rejected',
          id: 'answer-1',
          problems: [{ step: 'front', reason: copy.answers.cutCorner }],
        },
        [copy.playground.twoAgain]: {
          status: 'rejected',
          id: 'answer-1',
          problems: [
            { step: 'front', reason: copy.answers.cutCorner },
            { step: 'selfie', reason: copy.answers.darkFace },
          ],
        },
        [copy.playground.otherDocument]: {
          status: 'rejected',
          id: 'answer-1',
          problems: [{ step: 'document', reason: copy.answers.expired }],
        },
        [copy.playground.refused]: {
          status: 'rejected',
          id: 'answer-1',
          line: copy.answers.refused,
          problems: [],
        },
      },
    },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onPrivacy: opensScreen,
    onOpenSettings: opensScreen,
    onDone: opensScreen,
    onHelp: opensScreen,
    onBack: opensScreen,
  },
  dataTypes: { documents: 'IdentityDocument[]', review: 'IdentityReview' },
})
