import { useEffect } from 'react'

import { installDocsDocument } from '@/docs/theme-document'
import { LoadingRoom } from '@/look/loading/loading-room'

installDocsDocument()

export default function LoadingRoomRoute() {
  useEffect(installDocsDocument, [])

  return <LoadingRoom />
}
