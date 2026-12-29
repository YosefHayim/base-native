import copy from '@/copy/weighing-scale.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { WeighingScalePage } from '@/pages/weighing-scale-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Weighing scale',
    '/components/weighing-scale',
    copy.description,
  )
}

export default function WeighingScaleRoute() {
  return <WeighingScalePage />
}
