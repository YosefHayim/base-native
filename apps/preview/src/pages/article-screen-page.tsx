import copy from '@/copy/article-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { articleScreenPlayground } from '@/docs/playgrounds/article-screen'
import { describeWords } from '@/docs/screen-words'
import { ArticleScreenShowcase } from '@/pages/article-screen-showcase'
import { ArticleScreenPreview } from './article-screen-preview'

export function ArticleScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={articleScreenPlayground}
      previewPath="/preview/article-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('ArticleWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ArticleScreenShowcase />}
      title={copy.title}
    >
      <ArticleScreenPreview />
    </ComponentPage>
  )
}
