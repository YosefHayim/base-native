import { lazy, Suspense } from 'react'
import { useIsInPreviewRoom } from '@/docs/list-preview/is-in-preview-room'
import { useIsInDevice } from '@/docs/window/device-page'

import { isAssistantReady } from './settings'

const AssistantInCorner = lazy(async function loadCorner() {
  const { AssistantInCorner } = await import('./assistant-in-corner')

  return { default: AssistantInCorner }
})

// No browser loads the script of the button while the assistant is off.
export function WebsiteAssistant() {
  // The phone on the stage and the preview card of the list show a page once
  // more. Nobody has opened that one.
  const isInDevice = useIsInDevice()
  const isInPreviewRoom = useIsInPreviewRoom()

  if (isAssistantReady == false || isInDevice || isInPreviewRoom) {
    return null
  }

  return (
    <Suspense fallback={null}>
      <AssistantInCorner />
    </Suspense>
  )
}
