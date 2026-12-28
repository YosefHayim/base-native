import copy from '@/copy/listener.json'
import { ComponentPage } from '@/docs/component-page'
import { listenerPlayground } from '@/docs/playgrounds/listener'
import { ListenerPreview } from '@/pages/listener-preview'
import { ListenerShowcase } from '@/pages/listener-showcase'

export function ListenerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={listenerPlayground}
      previewPath="/preview/listener"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ListenerShowcase />}
      title={copy.title}
    >
      <ListenerPreview />
    </ComponentPage>
  )
}
