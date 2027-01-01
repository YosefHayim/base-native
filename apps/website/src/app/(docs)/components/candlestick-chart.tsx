// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CandlestickChartExamples } from '@/components/charts/candlestick-chart/examples'
import { candlestickChartPlayground } from '@/components/charts/candlestick-chart/playground'
import { CandlestickChartShowcase } from '@/components/charts/candlestick-chart/showcase'
import copy from '@/components/charts/candlestick-chart/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/candlestick-chart',
    copy.description,
  )
}

export default function CandlestickChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={candlestickChartPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CandlestickChartShowcase />}
      title={copy.title}
    >
      <CandlestickChartExamples />
    </ComponentPage>
  )
}
