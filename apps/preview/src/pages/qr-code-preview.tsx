import { QrCode, type QrCodeSize } from 'base-native/qr-code'
import copy from '@/copy/qr-code.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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
    <SampleCase
      key={qrSize.size}
      api={qrSize.api}
      name={qrSize.name}
      span="half"
    >
      <QrCode entrance={NO_ENTRANCE} size={qrSize.size} text={copy.sample} />
    </SampleCase>
  )
}

export function QrCodePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {QR_SIZE_CASES.map(showQrSize)}
      </SampleGroup>

      <SampleGroup note={copy.wordNote} title={copy.wordTitle}>
        <SampleCase api={copy.wordApi} name={copy.wordName} span="third">
          <QrCode entrance={NO_ENTRANCE} text={copy.hello} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
