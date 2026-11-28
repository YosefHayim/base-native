import copy from '@/copy/email-template.json'
import { ComponentPage } from '@/docs/component-page'
import { EmailTemplatePreview } from '@/pages/email-template-preview'

export function EmailTemplatePage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/email-template"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <EmailTemplatePreview />
    </ComponentPage>
  )
}
