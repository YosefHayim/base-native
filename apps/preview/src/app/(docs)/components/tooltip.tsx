import { writeControlMetadata } from '@/docs/page-metadata'
import { TooltipPage } from '@/pages/tooltip-page'

export function generateMetadata() {
  return writeControlMetadata('Tooltip', '/components/tooltip')
}

export default function TooltipRoute() {
  return <TooltipPage />
}
