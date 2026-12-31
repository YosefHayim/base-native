import type { SharedWords } from '../../design/language'
import type { PieceShape } from '../identity-check-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    identityCheckScreen: IdentityCheckWords
  }
}

export interface IdentityCheckWords
  extends Pick<SharedWords, 'back' | 'close'> {
  // Why it is asked, and what happens to the pictures. The answers to these
  // three questions come from the app.
  title: string
  purpose: string
  seenBy: string
  keptUntil: string
  privacy: string
  start: string
  document: string
  documentLine: string
  // What to hold into the frame.
  takeFront: string
  takeFrontLine: string
  takeBack: string
  takeBackLine: string
  takePage: string
  takePageLine: string
  takeFace: string
  takeFaceLine: string
  takePicture: string
  // About the picture that was just taken.
  checkDocument: string
  checkDocumentLine: string
  checkFace: string
  checkFaceLine: string
  usePicture: string
  takeAgain: string
  cameraFailed: string
  blocked: string
  blockedLine: string
  openSettings: string
  // The pictures in a list.
  front: string
  backSide: string
  page: string
  face: string
  ready: string
  readyLine: string
  sendPictures: (pictureCount: number) => string
  sending: string
  sendingLine: string
  sendingFailed: string
  waiting: string
  accepted: string
  goOn: string
  rejected: (pictureCount: number) => string
  takeAllAgain: string
  otherDocument: string
  chooseDocument: string
  refused: string
  help: string
}

export const englishIdentityCheckWords = {
  title: 'Check that it’s you',
  purpose: 'What your pictures are for',
  seenBy: 'Who sees them',
  keptUntil: 'How long they’re kept',
  privacy: 'Read the privacy policy',
  start: 'Continue',
  document: 'What do you have with you?',
  documentLine: 'It has to be the real one, not a copy or a screen',
  takeFront: 'The front',
  takeFrontLine: 'Fit all four corners into the frame',
  takeBack: 'Now the back',
  takeBackLine: 'Turn it over and fit it in again',
  takePage: 'The page with your photo',
  takePageLine: 'Fit the whole page into the frame',
  takeFace: 'Now your face',
  takeFaceLine: 'Look straight ahead, without glasses or a cap',
  takePicture: 'Take the picture',
  checkDocument: 'Can you read every word?',
  checkDocumentLine: 'Nothing cut off, no bright spots',
  checkFace: 'Is your face clear?',
  checkFaceLine: 'In the light, with nothing in front of it',
  usePicture: 'Use this picture',
  takeAgain: 'Take it again',
  cameraFailed: 'The camera didn’t answer. Try again.',
  blocked: 'The camera is off for this app',
  blockedLine: 'Turn it on in Settings and come back here',
  openSettings: 'Open Settings',
  front: 'Front',
  backSide: 'Back',
  page: 'Photo page',
  face: 'Your face',
  ready: 'Ready to send',
  readyLine: 'Look once more. Press a picture to take it again.',
  sendPictures: function writeSend(pictureCount: number) {
    if (pictureCount == 1) {
      return 'Send 1 picture'
    }

    return `Send ${pictureCount} pictures`
  },
  sending: 'Sending your pictures',
  sendingLine: 'Keep the app open for a moment',
  sendingFailed:
    'That didn’t go through. Check your connection and try again, your pictures are still here.',
  waiting: 'Your pictures are being checked',
  accepted: 'It’s you',
  goOn: 'Continue',
  rejected: function writeRejected(pictureCount: number) {
    if (pictureCount == 1) {
      return 'One picture is needed again'
    }

    return `${pictureCount} pictures are needed again`
  },
  takeAllAgain: 'Take them again',
  otherDocument: 'Another document is needed',
  chooseDocument: 'Choose another document',
  refused: 'We couldn’t check who you are',
  help: 'Get help',
}

export function nameShape(
  words: IdentityCheckWords,
  shape: PieceShape,
): string {
  switch (shape) {
    case 'front':
      return words.front
    case 'back':
      return words.backSide
    case 'page':
      return words.page
    case 'face':
      return words.face
  }
}

// What to do now, for the camera and for the picture it took.
export function pickCaptureWords(
  words: IdentityCheckWords,
  shape: PieceShape,
  isTaken: boolean,
) {
  if (isTaken && shape == 'face') {
    return { title: words.checkFace, line: words.checkFaceLine }
  }

  if (isTaken) {
    return { title: words.checkDocument, line: words.checkDocumentLine }
  }

  switch (shape) {
    case 'front':
      return { title: words.takeFront, line: words.takeFrontLine }
    case 'back':
      return { title: words.takeBack, line: words.takeBackLine }
    case 'page':
      return { title: words.takePage, line: words.takePageLine }
    case 'face':
      return { title: words.takeFace, line: words.takeFaceLine }
  }
}
