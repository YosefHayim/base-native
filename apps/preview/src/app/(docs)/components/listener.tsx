// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/listener.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { listenerPlayground } from '@/docs/playgrounds/ai/listener'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ListenerExamples } from '@/examples/ai/listener-examples'
import { ListenerShowcase } from '@/examples/ai/listener-showcase'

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
