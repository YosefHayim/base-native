import copy from '@/copy/privacy.json'
import { writePageMetadata } from '@/docs/shell/page-metadata'
import { PrivacyScreen } from '@/pages/site/privacy-screen'

export function generateMetadata() {
  return writePageMetadata({
    title: copy.title,
    description: copy.description,
    path: '/privacy',
  })
}

export default function PrivacyRoute() {
  return <PrivacyScreen />
}
