import copy from '@/copy/ripple-code.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { RippleCodePage } from '@/pages/ripple-code-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Ripple code',
    '/components/ripple-code',
    copy.description,
  )
}

export default function RippleCodeRoute() {
  return <RippleCodePage />
}
