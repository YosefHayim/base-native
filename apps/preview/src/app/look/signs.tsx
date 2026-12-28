import { useEffect } from 'react'

import { installDocsDocument } from '@/docs/theme-document'
import { SignBoard } from '@/look/signs/sign-board'

installDocsDocument()

export default function SignsRoute() {
  useEffect(installDocsDocument, [])

  return <SignBoard />
}
