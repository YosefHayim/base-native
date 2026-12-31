// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    linkPreview: LinkPreviewWords
  }
}

export interface LinkPreviewWords {
  removePreview: string
  loadingPreview: string
}

export const englishLinkPreviewWords = {
  // Only heard, with a screen reader.
  removePreview: 'Remove the preview',
  loadingPreview: 'Loading the preview',
}
