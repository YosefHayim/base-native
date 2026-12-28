import { Share } from 'react-native'

import { tracks } from '@/sound/tracks'

import {
  type FileChoice,
  type FileFacts,
  readEnding,
  readFileKind,
  type SentFile,
  splitIntoPages,
} from './file-rules'
import { exampleFiles } from './messages-data'
import { cutNote, type KeptPart } from './sound-rules'

// On a phone this is where your own package for photos and files goes. The
// example gives back a drawn photo, a list or a whistled note, so it needs none.
export const localFiles = {
  async choose(choice: FileChoice): Promise<readonly FileFacts[]> {
    return [exampleFiles[choice]]
  },

  async open(file: FileFacts, id: string): Promise<SentFile> {
    const sentFile: SentFile = {
      id,
      kind: readFileKind(file),
      name: file.name,
      ending: readEnding(file.name),
      byteCount: file.size,
      address: '',
    }

    if (sentFile.kind == 'photo') {
      return { ...sentFile, drawing: 'bowl' }
    }

    if (sentFile.kind == 'voice') {
      return { ...sentFile, address: tracks.whistledNote.address }
    }

    return { ...sentFile, ...splitIntoPages(exampleFiles.file.text) }
  },

  // Your sound package cuts the file itself here. The example only plays a part of
  // its whistled note, and it never leaves the phone.
  async cutNote(note: SentFile, part: KeptPart): Promise<SentFile | null> {
    return cutNote(note, part)
  },

  release(_file: SentFile) {},

  save(_file: SentFile) {},

  // The share sheet of a phone can put a text into a file.
  async saveText(title: string, message: string) {
    await Share.share({ title, message })
  },
}
