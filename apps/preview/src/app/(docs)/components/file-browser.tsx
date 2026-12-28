import copy from '@/copy/file-browser.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { FileBrowserPage } from '@/pages/file-browser-page'

export function generateMetadata() {
  return writeControlMetadata(
    'File browser',
    '/components/file-browser',
    copy.description,
  )
}

export default function FileBrowserRoute() {
  return <FileBrowserPage />
}
