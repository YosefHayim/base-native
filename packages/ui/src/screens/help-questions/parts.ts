// What this person opened and rated in the list of questions.
import { useState } from 'react'

export interface HelpQuestionsTried {
  // The last search that led to an answer. It stays when the field is cleared.
  usedSearch: string
  readIds: string[]
  // The answers that got a No.
  unhelpfulIds: string[]
}

export const NOTHING_TRIED: HelpQuestionsTried = {
  usedSearch: '',
  readIds: [],
  unhelpfulIds: [],
}

interface HelpQuestionsSettings {
  search: string
  onRate: ((questionId: string, didHelp: boolean) => void) | undefined
  onTriedChange: ((tried: HelpQuestionsTried) => void) | undefined
}

export function useHelpQuestions({
  search,
  onRate,
  onTriedChange,
}: HelpQuestionsSettings) {
  const [openId, setOpenId] = useState<string | null>(null)
  const [tried, setTried] = useState(NOTHING_TRIED)
  const [helpfulIds, setHelpfulIds] = useState<string[]>([])

  function remember(nextTried: HelpQuestionsTried) {
    setTried(nextTried)
    onTriedChange?.(nextTried)
  }

  function pressQuestion(questionId: string) {
    if (openId == questionId) {
      setOpenId(null)
      return
    }

    setOpenId(questionId)

    let { usedSearch, readIds } = tried

    if (search != '') {
      usedSearch = search
    }

    if (readIds.includes(questionId) == false) {
      readIds = [...readIds, questionId]
    }

    remember({ ...tried, usedSearch, readIds })
  }

  function rate(questionId: string, didHelp: boolean) {
    if (didHelp) {
      setHelpfulIds([...helpfulIds, questionId])
    } else {
      remember({
        ...tried,
        unhelpfulIds: [...tried.unhelpfulIds, questionId],
      })
    }

    onRate?.(questionId, didHelp)
  }

  return {
    openId,
    helpfulIds,
    unhelpfulIds: tried.unhelpfulIds,
    pressQuestion,
    rate,
  }
}
