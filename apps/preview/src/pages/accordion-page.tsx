import { ComponentPage } from '@/docs/component-page'
import { AccordionPreview } from '@/pages/accordion-preview'

import copy from '@/copy/accordion.json'

export function AccordionPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/accordion"
      title={copy.title}
    >
      <AccordionPreview />
    </ComponentPage>
  )
}
