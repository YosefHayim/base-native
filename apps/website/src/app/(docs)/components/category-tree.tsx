// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CategoryTreeExamples } from '@/components/lists-and-tables/category-tree/examples'
import { categoryTreePlayground } from '@/components/lists-and-tables/category-tree/playground'
import { CategoryTreeShowcase } from '@/components/lists-and-tables/category-tree/showcase'
import copy from '@/components/lists-and-tables/category-tree/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/category-tree',
    copy.description,
  )
}

export default function CategoryTreePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={categoryTreePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CategoryTreeShowcase />}
      title={copy.title}
    >
      <CategoryTreeExamples />
    </ComponentPage>
  )
}
