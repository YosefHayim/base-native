import copy from '@/copy/category-tree.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { categoryTreePlayground } from '@/docs/playgrounds/category-tree'
import { CategoryTreeExamples } from '@/pages/category-tree-examples'
import { CategoryTreeShowcase } from '@/pages/category-tree-showcase'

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
