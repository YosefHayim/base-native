import copy from '@/copy/theme-toggle.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ThemeTogglePage } from '@/pages/theme-toggle-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Theme toggle',
    '/components/theme-toggle',
    copy.description,
  )
}

export default function ThemeToggleRoute() {
  return <ThemeTogglePage />
}
