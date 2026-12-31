import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    textEditors: EditorWords
  }
}

export interface EditorWords extends Pick<SharedWords, 'undo'> {
  heading: string
  bold: string
  italic: string
  strike: string
  bulletList: string
  orderedList: string
  quote: string
  code: string
  link: string
  image: string
  redo: string
  read: string
  write: string
  address: string
  addLink: string
  removeLink: string
  closeLink: string
  wrongAddress: string
}

export const englishTextEditorsWords = {
  heading: 'Heading',
  bold: 'Bold',
  italic: 'Italic',
  strike: 'Strikethrough',
  bulletList: 'Bulleted list',
  orderedList: 'Numbered list',
  quote: 'Quote',
  code: 'Code',
  link: 'Link',
  address: 'Web address',
  wrongAddress: 'Type a whole address, like example.com',
  // Only heard, with a screen reader.
  image: 'Add a picture',
  redo: 'Redo',
  read: 'Read it finished',
  write: 'Go on writing',
  addLink: 'Add link',
  removeLink: 'Remove link',
  closeLink: 'Close without a link',
}
