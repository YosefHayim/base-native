import { writeControlMetadata } from '@/docs/page-metadata'
import { ThemeTogglePage } from '@/pages/theme-toggle-page'

export function generateMetadata() {
  return writeControlMetadata('Theme toggle', '/components/theme-toggle')
}

export default function ThemeToggleRoute() {
  return <ThemeTogglePage />
}
