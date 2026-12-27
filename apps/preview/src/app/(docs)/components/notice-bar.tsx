import { writeControlMetadata } from '@/docs/page-metadata'
import { NoticeBarPage } from '@/pages/notice-bar-page'

export function generateMetadata() {
  return writeControlMetadata('Notice bar', '/components/notice-bar')
}

export default function NoticeBarRoute() {
  return <NoticeBarPage />
}
