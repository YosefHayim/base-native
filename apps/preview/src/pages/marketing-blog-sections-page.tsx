import copy from '@/copy/marketing-blog-sections.json'
import { ComponentPage } from '@/docs/component-page'
import { MarketingBlogSectionsPreview } from '@/pages/marketing-blog-sections-preview'
import { MarketingBlogSectionsShowcase } from '@/pages/marketing-blog-sections-showcase'

export function MarketingBlogSectionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/marketing-blog-sections"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarketingBlogSectionsShowcase />}
      title={copy.title}
    >
      <MarketingBlogSectionsPreview />
    </ComponentPage>
  )
}
