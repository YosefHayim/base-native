import copy from '@/copy/email-template.json'
import { ComponentPage } from '@/docs/component-page'
import { EmailTemplatePreview } from '@/pages/email-template-preview'

export function EmailTemplatePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/email-template"
      title={copy.title}
    >
      <EmailTemplatePreview />
    </ComponentPage>
  )
}
