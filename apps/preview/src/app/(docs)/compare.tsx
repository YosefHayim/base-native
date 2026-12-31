import { writeWithNumbers } from '@/compare/comparison'
import words from '@/compare/words.json'
import { writePageMetadata } from '@/docs/shell/page-metadata'
import { PageTitle } from '@/docs/shell/page-title'
import { CompareScreen } from '@/pages/site/compare-screen'

export function generateMetadata() {
  return writePageMetadata({
    title: words.title,
    description: writeWithNumbers(words.description),
    path: '/compare',
    pictureName: 'compare',
  })
}

export default function CompareRoute() {
  return (
    <>
      <PageTitle title={words.title} />
      <CompareScreen />
    </>
  )
}
