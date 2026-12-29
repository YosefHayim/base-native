import copy from '@/copy/article-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { articleScreenPlayground } from '@/docs/playgrounds/article-screen'
import { describeWords } from '@/docs/screen-words'
import { ArticleScreenExamples } from '@/pages/article-screen-examples'
import { ArticleScreenShowcase } from '@/pages/article-screen-showcase'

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
