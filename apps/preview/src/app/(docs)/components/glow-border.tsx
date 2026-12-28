import { writeControlMetadata } from '@/docs/page-metadata'
import { GlowBorderPage } from '@/pages/glow-border-page'

export function generateMetadata() {
  return writeControlMetadata('Glow border', '/components/glow-border')
}

export default function GlowBorderRoute() {
  return <GlowBorderPage />
}
