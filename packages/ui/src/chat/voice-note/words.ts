import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    voiceNote: VoiceNoteWords
  }
}

export interface VoiceNoteWords extends Pick<SharedWords, 'send'> {
  record: string
  stopRecording: string
  cancelRecording: string
  deleteNote: string
  play: string
  pause: string
  positionInNote: string
  trimStart: string
  trimEnd: string
  holdHint: string
  slideHint: string
  releaseHint: string
  tooShortHint: string
  recording: string
  recordingCancelled: string
  noteSent: string
}

export const englishVoiceNoteWords = {
  holdHint: 'Hold to record',
  slideHint: 'Slide to cancel',
  releaseHint: 'Release to cancel',
  tooShortHint: 'Keep holding to record',
  recording: 'Recording',
  recordingCancelled: 'Recording cancelled',
  noteSent: 'Voice note sent',
  // Only heard, with a screen reader.
  record: 'Record a voice note',
  stopRecording: 'Stop recording',
  cancelRecording: 'Cancel recording',
  deleteNote: 'Delete',
  play: 'Play',
  pause: 'Pause',
  positionInNote: 'Place in the note',
  trimStart: 'Start of the note',
  trimEnd: 'End of the note',
}
