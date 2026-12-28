import copy from '@/copy/signature-pad.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SignaturePadPage } from '@/pages/signature-pad-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Signature pad',
    '/components/signature-pad',
    copy.description,
  )
}

export default function SignaturePadRoute() {
  return <SignaturePadPage />
}
