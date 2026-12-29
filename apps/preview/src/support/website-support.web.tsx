import { useIsInDevice } from '@/docs/device-page'
import { useIsInPreviewRoom } from '@/docs/list-preview/preview-room'

import { ArrivingSupport } from './arriving-support'
import { SUPPORT_LOOK } from './support-look'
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

  return <ArrivingSupport look={SUPPORT_LOOK} supportPage={supportPage} />
}
