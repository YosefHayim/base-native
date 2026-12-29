import copy from '@/copy/candlestick-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { candlestickChartPlayground } from '@/docs/playgrounds/candlestick-chart'
import { CandlestickChartExamples } from '@/pages/candlestick-chart-examples'
import { CandlestickChartShowcase } from '@/pages/candlestick-chart-showcase'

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
