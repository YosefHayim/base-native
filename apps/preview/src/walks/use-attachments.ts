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
import type { HeardSound } from './use-voice-recorder'

interface Draft {
  id: string
  // Whose conversation it waits in.
  personId: string
  name: string
  // Nothing while the browser is still opening it.
  file: SentFile | null
}

// What the message field is used for right now.
export type FieldActivity = 'writing' | 'choosing' | 'recording'

interface Problem {
  personId: string
  words: string
}

// The files that wait to be sent, for each conversation. They only live in this
// browser, and all of them are let go when the app closes.
export function useAttachments() {
  const [drafts, setDrafts] = useState<readonly Draft[]>([])
  const [problem, setProblem] = useState<Problem | null>(null)
  const [activity, setActivity] = useState<FieldActivity>('writing')
  const openedFiles = useRef<SentFile[]>([])
  const isClosed = useRef(false)
  const fileCount = useRef(0)

  useEffect(function letGoAtTheEnd() {
    const files = openedFiles.current
    isClosed.current = false

    return function letGoOfAll() {
      isClosed.current = true

      for (const file of files) {
        localFiles.release(file)
      }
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

  async function openDraft(draftId: string, file: FileFacts) {
    const openedFile = await localFiles.open(file, draftId)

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
    activity,
    setActivity,
    // Somebody is busy with more than words, so nothing may interrupt them.
    isWorking: activity != 'writing' || drafts.length > 0,
    add,
    createId,
    keep,

    // Some browsers record a sound that they can't take apart again. The wave
    // then shows what was heard while recording.
    async openSound(sound: FileFacts, heard: HeardSound): Promise<SentFile> {
      const file = await localFiles.open(sound, createId())

      keep(file)

      return { ...heard, ...file, kind: 'voice' }
    },

    remove(draftId: string) {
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
