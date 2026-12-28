import copy from '@/copy/notice-bar.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { NoticeBarPage } from '@/pages/notice-bar-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Notice bar',
    '/components/notice-bar',
    copy.description,
  )
}

export default function NoticeBarRoute() {
  return <NoticeBarPage />
}
