import copy from '@/copy/glow-border.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { GlowBorderPage } from '@/pages/glow-border-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Glow border',
    '/components/glow-border',
    copy.description,
  )
}

export default function GlowBorderRoute() {
  return <GlowBorderPage />
}
