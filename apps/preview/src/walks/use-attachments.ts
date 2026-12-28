import { useEffect, useRef, useState } from 'react'
import type { ChatFile } from 'touchmade/conversation-screen'

import {
  type FileChoice,
  type FileFacts,
  findFileProblem,
  MOST_FILES,
  type SentFile,
} from './file-rules'
import { localFiles } from './local-files'
import { fileProblemWords } from './messages-data'
import { describeFile, pickIconKind } from './sent-files'
import { isWholeNote, type KeptPart } from './sound-rules'
import type { HeardSound } from './use-voice-recorder'

interface Draft {
  id: string
  // Whose conversation it waits in.
  personId: string
  name: string
  // Nothing while the browser is still opening it.
  file: SentFile | null
}

interface Problem {
  personId: string
  words: string
}

// The files that wait to be sent, for each conversation. They only live in this
// browser. A removed one is let go at once, and all others when the app closes.
export function useAttachments() {
  const [drafts, setDrafts] = useState<readonly Draft[]>([])
  const [problem, setProblem] = useState<Problem | null>(null)
  const openedFiles = useRef<SentFile[]>([])
  const isClosed = useRef(false)
  const fileCount = useRef(0)
  const removedDraftIds = useRef<string[]>([])

  useEffect(function letGoAtTheEnd() {
    isClosed.current = false

    return function letGoOfAll() {
      isClosed.current = true

      for (const file of openedFiles.current) {
        localFiles.release(file)
      }

      openedFiles.current = []
    }
  }, [])

  function createId() {
    fileCount.current += 1

    return `file-${fileCount.current}`
  }

  // Kept until the app closes, because a sent file can be opened again.
  function keep(file: SentFile) {
    if (isClosed.current) {
      localFiles.release(file)
      return
    }

    openedFiles.current.push(file)
  }

  function letGo(file: SentFile) {
    openedFiles.current = openedFiles.current.filter(function isOther({ id }) {
      return id != file.id
    })
    localFiles.release(file)
  }

  async function openDraft(draftId: string, file: FileFacts) {
    const openedFile = await localFiles.open(file, draftId)

    // Somebody took it out again before it was open.
    if (removedDraftIds.current.includes(draftId)) {
      localFiles.release(openedFile)
      return
    }

    keep(openedFile)
    setDrafts(function fillIn(current) {
      return current.map(function fillInOne(draft) {
        if (draft.id == draftId) {
          return { ...draft, file: openedFile }
        }

        return draft
      })
    })
  }

  function add(
    personId: string,
    files: readonly FileFacts[],
    choice: FileChoice,
  ) {
    const waitingCount = listOf(personId).length
    const newDrafts: Draft[] = []
    const refusals: string[] = []

    for (const file of files) {
      const fileProblem = findFileProblem(file, choice)

      if (fileProblem != null) {
        refusals.push(`${file.name}: ${fileProblemWords[fileProblem]}`)
        continue
      }

      if (waitingCount + newDrafts.length == MOST_FILES) {
        refusals.push(fileProblemWords['too-many'])
        break
      }

      const id = createId()

      newDrafts.push({ id, personId, name: file.name, file: null })
      openDraft(id, file)
    }

    setDrafts(function addAll(current) {
      return [...current, ...newDrafts]
    })

    if (refusals.length == 0) {
      setProblem(null)
      return
    }

    setProblem({ personId, words: refusals.join('\n') })
  }

  function listOf(personId: string) {
    return drafts.filter(function isOfPerson(draft) {
      return draft.personId == personId
    })
  }

  return {
    hasDrafts: drafts.length > 0,
    add,
    createId,
    keep,
    letGo,

    // Some browsers record a sound that they can't take apart again. The wave
    // then shows what was heard while recording.
    async openSound(sound: FileFacts, heard: HeardSound): Promise<SentFile> {
      const file = await localFiles.open(sound, createId())

      keep(file)

      return { ...heard, ...file, kind: 'voice' }
    },

    // The whole recording is let go, because only the kept part is sent. Nothing
    // when this browser can't cut it.
    async cutNote(note: SentFile, part: KeptPart) {
      if (isWholeNote(note, part)) {
        return note
      }

      const keptNote = await localFiles.cutNote(note, part)

      if (keptNote == null) {
        return null
      }

      letGo(note)
      keep(keptNote)

      return keptNote
    },

    remove(draftId: string) {
      const removedDraft = drafts.find(function isRemoved({ id }) {
        return id == draftId
      })

      removedDraftIds.current.push(draftId)

      if (removedDraft?.file != null) {
        letGo(removedDraft.file)
      }

      setDrafts(function removeOne(current) {
        return current.filter(function isOther({ id }) {
          return id != draftId
        })
      })
    },

    // As the message field shows them.
    listDrafts(personId: string) {
      return listOf(personId).map(describeDraft)
    },

    readProblem(personId: string) {
      if (problem?.personId == personId) {
        return problem.words
      }

      return null
    },

    forgetProblem() {
      setProblem(null)
    },

    // Gives the files to a message, and the field is empty again.
    take(personId: string) {
      const files: SentFile[] = []

      for (const { file } of listOf(personId)) {
        if (file != null) {
          files.push(file)
        }
      }

      setDrafts(function removeTaken(current) {
        return current.filter(function isOfAnother(draft) {
          return draft.personId != personId
        })
      })
      setProblem(null)

      return files
    },
  }
}

function describeDraft({ id, name, file }: Draft): ChatFile {
  if (file == null) {
    return { id, name, kind: 'document', description: '', status: 'uploading' }
  }

  return {
    id,
    name,
    kind: pickIconKind(file),
    description: describeFile(file),
    status: 'complete',
    picture: file.picture,
  }
}
