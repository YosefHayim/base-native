import { useIsInPreviewRoom } from '@/docs/list-preview/is-in-preview-room'
import { useIsInDevice } from '@/docs/window/device-page'

import { ArrivingSupport } from './arriving-support'
import { useSupportPage } from './support-page'

export function WebsiteSupport() {
  const supportPage = useSupportPage()

  // The phone on the stage and the preview card of the list show a page once
  // more. Nobody has opened that one.
  const isInDevice = useIsInDevice()
  const isInPreviewRoom = useIsInPreviewRoom()

  if (supportPage == '' || isInDevice || isInPreviewRoom) {
    return null
  }

  return <ArrivingSupport supportPage={supportPage} />
}
