// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/candlestick-chart.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { candlestickChartPlayground } from '@/docs/playgrounds/charts/candlestick-chart'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CandlestickChartExamples } from '@/examples/charts/candlestick-chart-examples'
import { CandlestickChartShowcase } from '@/examples/charts/candlestick-chart-showcase'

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
