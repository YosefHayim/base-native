import { ArticleScreenExamples } from '@/components/screens/article-screen/examples'
import { articleScreenPlayground } from '@/components/screens/article-screen/playground'
import { ArticleScreenShowcase } from '@/components/screens/article-screen/showcase'
import copy from '@/components/screens/article-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
