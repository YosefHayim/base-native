import { writeControlMetadata } from '@/docs/page-metadata'
import { FormPage } from '@/pages/form-page'

export function generateMetadata() {
  return writeControlMetadata('Form')
}

export default function FormRoute() {
  return <FormPage />
}
