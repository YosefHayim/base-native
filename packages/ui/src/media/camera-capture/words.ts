// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    cameraCapture: CameraCaptureWords
  }
}

export interface CameraCaptureWords {
  photo: string
  video: string
  modes: string
  takePicture: string
  startFilming: string
  stopFilming: string
  zoom: string
  grid: string
  flip: string
  lastPicture: string
}

export const englishCameraCaptureWords = {
  photo: 'Photo',
  video: 'Video',
  // Only heard, with a screen reader.
  modes: 'Mode',
  takePicture: 'Take a picture',
  startFilming: 'Start filming',
  stopFilming: 'Stop filming',
  zoom: 'Zoom',
  grid: 'Grid lines',
  flip: 'Turn the camera around',
  lastPicture: 'Last picture',
}
