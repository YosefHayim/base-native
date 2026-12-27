import { writeControlMetadata } from '@/docs/page-metadata'
import { ButtonGroupPage } from '@/pages/button-group-page'

export function generateMetadata() {
  return writeControlMetadata('Button group', '/components/button-group')
}

export default function ButtonGroupRoute() {
  return <ButtonGroupPage />
}
