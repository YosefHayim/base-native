import copy from '@/copy/social-button.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SocialButtonPage } from '@/pages/social-button-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Social button',
    '/components/social-button',
    copy.description,
  )
}

export default function SocialButtonRoute() {
  return <SocialButtonPage />
}
