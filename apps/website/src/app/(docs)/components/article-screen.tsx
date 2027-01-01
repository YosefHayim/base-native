import copy from '@/copy/article-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { articleScreenPlayground } from '@/docs/playgrounds/screens/article-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ArticleScreenExamples } from '@/examples/screens/article-screen-examples'
import { ArticleScreenShowcase } from '@/examples/screens/article-screen-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/article-screen',
    copy.description,
  )
}

export default function ArticleScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={articleScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('ArticleWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ArticleScreenShowcase />}
      title={copy.title}
    >
      <ArticleScreenExamples />
    </ComponentPage>
  )
}
