import copy from '@/copy/theme-editor.json'
import { writePageMetadata } from '@/docs/page-metadata'
import { ThemeScreen } from '@/pages/theme-screen'

export function generateMetadata() {
  return writePageMetadata({
    title: copy.title,
    description: copy.description,
    path: '/theme',
  })
}

export default function ThemeRoute() {
  return <ThemeScreen />
}
