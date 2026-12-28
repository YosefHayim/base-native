import copy from '@/copy/form.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { FormPage } from '@/pages/form-page'

export function generateMetadata() {
  return writeControlMetadata('Form', '/components/form', copy.description)
}

export default function FormRoute() {
  return <FormPage />
}
