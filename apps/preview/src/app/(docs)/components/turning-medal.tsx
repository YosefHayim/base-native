import copy from '@/copy/turning-medal.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TurningMedalPage } from '@/pages/turning-medal-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Turning medal',
    '/components/turning-medal',
    copy.description,
  )
}

export default function TurningMedalRoute() {
  return <TurningMedalPage />
}
