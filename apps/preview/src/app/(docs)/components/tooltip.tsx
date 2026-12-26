import { writeControlMetadata } from '@/docs/page-metadata'
import { TooltipPage } from '@/pages/tooltip-page'

export function generateMetadata() {
  return writeControlMetadata('Tooltip')
}

export default function TooltipRoute() {
  return <TooltipPage />
}
