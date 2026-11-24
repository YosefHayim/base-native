import copy from '@/copy/email-template.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { EmailTemplatePreview } from '@/pages/email-template-preview'

export function EmailTemplatePage() {
  return (
    <ComponentPage
      description={copy.description}
      frame="screen"
      previewPath="/preview/email-template"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <EmailTemplatePreview />
    </ComponentPage>
  )
}
