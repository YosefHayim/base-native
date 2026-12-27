import { writeControlMetadata } from '@/docs/page-metadata'
import { QrCodePage } from '@/pages/qr-code-page'

export function generateMetadata() {
  return writeControlMetadata('QR code', '/components/qr-code')
}

export default function QrCodeRoute() {
  return <QrCodePage />
}
