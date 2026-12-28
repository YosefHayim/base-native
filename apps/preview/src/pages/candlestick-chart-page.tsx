import copy from '@/copy/candlestick-chart.json'
import { ComponentPage } from '@/docs/component-page'
import { candlestickChartPlayground } from '@/docs/playgrounds/candlestick-chart'
import { CandlestickChartPreview } from '@/pages/candlestick-chart-preview'
import { CandlestickChartShowcase } from '@/pages/candlestick-chart-showcase'

export function CandlestickChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={candlestickChartPlayground}
      previewPath="/preview/candlestick-chart"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CandlestickChartShowcase />}
      title={copy.title}
    >
      <CandlestickChartPreview />
    </ComponentPage>
  )
}
