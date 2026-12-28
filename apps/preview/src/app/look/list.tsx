import { useEffect } from 'react'

import { installDocsDocument } from '@/docs/theme-document'
import { ListPage } from '@/look/list/list-page'

installDocsDocument()

export default function ListRoute() {
  useEffect(installDocsDocument, [])

  return <ListPage />
}
