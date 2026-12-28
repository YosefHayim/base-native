import copy from '@/copy/voice-orb.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { VoiceOrbPage } from '@/pages/voice-orb-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Voice orb',
    '/components/voice-orb',
    copy.description,
  )
}

export default function VoiceOrbRoute() {
  return <VoiceOrbPage />
}
