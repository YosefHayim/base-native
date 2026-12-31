// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/category-tree.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { categoryTreePlayground } from '@/docs/playgrounds/lists-and-tables/category-tree'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CategoryTreeExamples } from '@/examples/lists-and-tables/category-tree-examples'
import { CategoryTreeShowcase } from '@/examples/lists-and-tables/category-tree-showcase'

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
