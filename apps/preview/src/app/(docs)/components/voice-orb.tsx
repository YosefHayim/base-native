import { writeControlMetadata } from '@/docs/page-metadata'
import { VoiceOrbPage } from '@/pages/voice-orb-page'

export function generateMetadata() {
  return writeControlMetadata('Voice orb', '/components/voice-orb')
}

export default function VoiceOrbRoute() {
  return <VoiceOrbPage />
}
