import copy from '@/copy/passport-stamps.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PassportStampsPage } from '@/pages/passport-stamps-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Passport stamps',
    '/components/passport-stamps',
    copy.description,
  )
}

export default function PassportStampsRoute() {
  return <PassportStampsPage />
}
