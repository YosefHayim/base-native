import copy from '@/copy/theme-editor.json'
import { writeTabTitle } from '@/docs/page-metadata'
import { ThemeScreen } from '@/pages/theme-screen'

export function generateMetadata() {
  return {
    title: writeTabTitle(copy.title),
    description: copy.description,
  }
}

export default function ThemeRoute() {
  return <ThemeScreen />
}
