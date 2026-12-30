import { usePathname } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import type { AddressWord } from '@/docs/component-page/stage/page-choices'
import { useIsInPreviewRoom } from '@/docs/list-preview/is-in-preview-room'
import { usePageTheme } from '@/docs/theme/use-page-theme'
import { useIsInDevice } from '@/docs/window/device-page'
import { useIsStatisticsOn } from '@/statistics/project-key'
import { statistics } from '@/statistics/statistics'
import { useCampaignWords } from '@/statistics/use-campaign-words'

import { keepAnswer, useVisitorAnswer } from './answer-memory'
import { needsQuestion, readAcceptedIds, readAnswerEnd } from './answer-rules'
import { ConsentBanner } from './banner'
import { isRefusedByBrowser } from './browser-refusal'
import { RefusedNote } from './refused-note'
import { settingsDoor } from './settings-door'

type Presence = 'away' | 'asking' | 'reopened'

export function WebsiteConsent() {
  const isStatisticsOn = useIsStatisticsOn()

  // The phone on the stage and the preview card of the list show a page once
  // more. Nobody has opened that one.
  const isInDevice = useIsInDevice()
  const isInPreviewRoom = useIsInPreviewRoom()

  // They leave the address bar on every page, also when nothing is counted.
  const campaignWords = useCampaignWords()

  if (isInDevice || isInPreviewRoom || isStatisticsOn == false) {
    return null
  }

  return <AskingConsent campaignWords={campaignWords} />
}

interface AskingConsentProps {
  // Null until the address is read.
  campaignWords: readonly AddressWord[] | null
}

// Only drawn in a browser, never while a page is built.
function AskingConsent({ campaignWords }: AskingConsentProps) {
  const pathname = usePathname()
  const themeMode = usePageTheme()
  const answer = useVisitorAnswer()
  const [openedAt] = useState(Date.now)
  const focusedBefore = useRef<Element | null>(null)

  const isRefused = isRefusedByBrowser()
  const moment = { answer, now: openedAt, isRefusedByBrowser: isRefused }
  const acceptedIds = readAcceptedIds(moment)
  const countsVisits = acceptedIds.includes('visits')

  const [presence, setPresence] = useState<Presence>(function askNewVisitor() {
    if (needsQuestion(moment)) {
      return 'asking'
    }

    return 'away'
  })

  useEffect(function openFromFooter() {
    return settingsDoor.listen(function openSettings() {
      focusedBefore.current = document.activeElement
      setPresence('reopened')
    })
  }, [])

  useEffect(
    function followAnswer() {
      if (answer == null) {
        statistics.allow([], 0)

        return
      }

      statistics.allow(acceptedIds, readAnswerEnd(answer))
    },
    [acceptedIds, answer],
  )

  useEffect(
    function countOpenedPage() {
      if (countsVisits && campaignWords != null) {
        statistics.countPage(pathname, campaignWords)
      }
    },
    [pathname, countsVisits, campaignWords],
  )

  function goAway() {
    setPresence('away')

    if (focusedBefore.current instanceof HTMLElement) {
      focusedBefore.current.focus({ preventScroll: true })
    }

    focusedBefore.current = null
  }

  if (presence == 'away') {
    return null
  }

  if (isRefused) {
    return <RefusedNote onClose={goAway} />
  }

  return (
    <ConsentBanner
      isReopened={presence == 'reopened'}
      key={presence}
      savedIds={acceptedIds}
      themeMode={themeMode}
      onAnswer={keepAnswer}
      onGone={goAway}
    />
  )
}
