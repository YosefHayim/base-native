import { QrCode, type QrCodeSize } from 'touchmade/qr-code'
import copy from '@/copy/qr-code.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const NO_ENTRANCE = 'none' as const

interface QrSizeCase {
  api: string
  name: string
  size: QrCodeSize
}

const QR_SIZE_CASES: readonly QrSizeCase[] = [
  { api: copy.smallApi, name: copy.smallName, size: 'sm' },
  { api: copy.mediumApi, name: copy.mediumName, size: 'md' },
  { api: copy.largeApi, name: copy.largeName, size: 'lg' },
  { api: copy.extraApi, name: copy.extraName, size: 'xl' },
]

function showQrSize(qrSize: QrSizeCase) {
  return (
    <ExampleCase
      key={qrSize.size}
      api={qrSize.api}
      name={qrSize.name}
      span="half"
    >
      <QrCode entrance={NO_ENTRANCE} size={qrSize.size} text={copy.sample} />
    </ExampleCase>
  )
}

export function QrCodeExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {QR_SIZE_CASES.map(showQrSize)}
      </ExampleGroup>

      <ExampleGroup note={copy.wordNote} title={copy.wordTitle}>
        <ExampleCase api={copy.wordApi} name={copy.wordName} span="third">
          <QrCode entrance={NO_ENTRANCE} text={copy.hello} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
