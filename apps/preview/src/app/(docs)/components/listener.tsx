import copy from '@/copy/listener.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { listenerPlayground } from '@/docs/playgrounds/listener'
import { ListenerExamples } from '@/pages/listener-examples'
import { ListenerShowcase } from '@/pages/listener-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/listener',
    copy.description,
  )
}

export default function ListenerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={listenerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ListenerShowcase />}
      title={copy.title}
    >
      <ListenerExamples />
    </ComponentPage>
  )
}
