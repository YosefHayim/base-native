import copy from '@/copy/marketing-blog-post-pages.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingBlogPostPagesPreview } from '@/pages/marketing-blog-post-pages-preview'

export function MarketingBlogPostPagesPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-blog-post-pages"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MarketingBlogPostPagesPreview />
    </ComponentPage>
  )
}
