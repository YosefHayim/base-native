import copy from '@/copy/marketing-blog-listing-pages.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingBlogListingPagesPreview } from '@/pages/marketing-blog-listing-pages-preview'

export function MarketingBlogListingPagesPage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/marketing-blog-listing-pages"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MarketingBlogListingPagesPreview />
    </ComponentPage>
  )
}
