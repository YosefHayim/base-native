import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    chatInput: ChatInputWords
  }
}

export interface ChatInputWords extends Pick<SharedWords, 'send'> {
  message: string
  writeAMessage: string
  attachFile: string
  removeFile: (fileName: string) => string
  stop: string
}

export const englishChatInputWords = {
  writeAMessage: 'Write a message',
  // Only heard, with a screen reader.
  message: 'Message',
  attachFile: 'Attach a file',
  removeFile(fileName: string) {
    return `Remove ${fileName}`
  },
  stop: 'Stop',
}
