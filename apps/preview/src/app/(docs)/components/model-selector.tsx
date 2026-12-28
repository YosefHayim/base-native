import { writeControlMetadata } from '@/docs/page-metadata'
import { ModelSelectorPage } from '@/pages/model-selector-page'

export function generateMetadata() {
  return writeControlMetadata('Model selector', '/components/model-selector')
}

export default function ModelSelectorRoute() {
  return <ModelSelectorPage />
}
