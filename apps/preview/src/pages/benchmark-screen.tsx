import { Button } from 'base-native/button'
import { theme } from 'base-native/theme'
import { useRef, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import type { FrameReport } from '../benchmark/frame-report'
import {
  findFewestPackages,
  KIT_WEIGHTS,
  type KitWeight,
} from '../benchmark/kit-weight'
import {
  type FrameSampleRequest,
  useFrameSample,
} from '../benchmark/use-frame-sample'
import en from '../en.json'

const copyCount = 200
const cardWidth = 240
const pageGap = 16
const pageMaxWidth = 720

type SampleKind = 'buttons' | 'views'

interface StoredReports {
  buttons: FrameReport | null
  views: FrameReport | null
}

interface ReportCardProps {
  title: string
  report: FrameReport | null
}

interface ReportLineProps {
  label: string
  reading: string
}

interface CopyListProps {
  kind: SampleKind
  renderTick: number
}

interface WeightRowProps {
  kit: KitWeight
}

interface WeightNoteProps {
  note: string | null
}

interface FinishedSample {
  kind: SampleKind
  report: FrameReport
}

function readFinishedSample(
  request: FrameSampleRequest | null,
  frameReport: FrameReport | null,
  sampleKind: SampleKind | null,
): FinishedSample | null {
  const isIdle = request == null

  if (isIdle) {
    return null
  }

  const isReportMissing = frameReport == null

  if (isReportMissing) {
    return null
  }

  const isStale = frameReport.runId != request.runId

  if (isStale) {
    return null
  }

  const isKindMissing = sampleKind == null

  if (isKindMissing) {
    return null
  }

  return {
    kind: sampleKind,
    report: frameReport,
  }
}

function ignorePress() {}

function listCopyIds(count: number) {
  const copyIds: number[] = []

  for (let copyNumber = 1; copyNumber <= count; copyNumber += 1) {
    copyIds.push(copyNumber)
  }

  return copyIds
}

const copyIds = listCopyIds(copyCount)

function readMilliseconds(duration: number) {
  const rounded = duration.toFixed(1)

  return `${rounded} ms`
}

function readPackageReading(addedPackageCount: number) {
  return `${addedPackageCount} ${en.packagesWord}`
}

function readMegabytes(unpackedBytes: number) {
  const bytesPerMegabyte = 1000000
  const megabytes = unpackedBytes / bytesPerMegabyte
  const rounded = megabytes.toFixed(1)

  return `${rounded} ${en.megabyteWord}`
}

function readKitNote(kitName: string) {
  const isBaseNative = kitName == 'base-native'

  if (isBaseNative) {
    return en.baseNativeWeightNote
  }

  const isExpoUi = kitName == 'Expo UI'

  if (isExpoUi) {
    return en.expoUiWeightNote
  }

  return null
}

function WeightNote({ note }: WeightNoteProps) {
  const isMissing = note == null

  if (isMissing) {
    return null
  }

  return <Text style={looks.note}>{note}</Text>
}

function WeightRow({ kit }: WeightRowProps) {
  const packageReading = readPackageReading(kit.addedPackageCount)
  const byteReading = readMegabytes(kit.unpackedBytes)
  const note = readKitNote(kit.kitName)

  return (
    <View style={looks.weightRow}>
      <Text style={looks.cardTitle}>{kit.kitName}</Text>

      <View style={looks.weightFigures}>
        <Text style={looks.reading}>{packageReading}</Text>
        <Text style={looks.reading}>{byteReading}</Text>
      </View>

      <WeightNote note={note} />
    </View>
  )
}

function renderWeightRow(kit: KitWeight) {
  return <WeightRow key={kit.kitName} kit={kit} />
}

function renderFewestLine(fewestKit: KitWeight | null) {
  const isMissing = fewestKit == null

  if (isMissing) {
    return null
  }

  const isNotBaseNative = fewestKit.kitName != 'base-native'

  if (isNotBaseNative) {
    return null
  }

  return <Text style={looks.paragraph}>{en.fewestPackages}</Text>
}

function ReportLine({ label, reading }: ReportLineProps) {
  return (
    <Text style={looks.reading}>
      {label}: {reading}
    </Text>
  )
}

function ReportCard({ title, report }: ReportCardProps) {
  const isWaiting = report == null

  if (isWaiting) {
    return (
      <View style={looks.card}>
        <Text style={looks.cardTitle}>{title}</Text>
        <Text style={looks.waiting}>{en.waitingResult}</Text>
      </View>
    )
  }

  const medianReading = readMilliseconds(report.medianFrameMilliseconds)
  const maxReading = readMilliseconds(report.maxFrameMilliseconds)
  const sampleReading = String(report.sampleCount)
  const droppedReading = String(report.droppedFrameCount)

  return (
    <View style={looks.card}>
      <Text style={looks.cardTitle}>{title}</Text>
      <Text style={looks.thread}>{en.threadLabel}</Text>
      <ReportLine label={en.sampleCountLabel} reading={sampleReading} />
      <ReportLine label={en.medianLabel} reading={medianReading} />
      <ReportLine label={en.maxLabel} reading={maxReading} />
      <ReportLine label={en.droppedLabel} reading={droppedReading} />
    </View>
  )
}

function CopyList({ kind, renderTick }: CopyListProps) {
  const buttonLabel = `${en.buttonLink} ${renderTick}`

  function renderButtonCopy(copyId: number) {
    return (
      <Button
        key={copyId}
        label={buttonLabel}
        variant="primary"
        onPress={ignorePress}
      />
    )
  }

  function renderPlainCopy(copyId: number) {
    return (
      <View key={copyId} style={looks.plainCopy}>
        <Text style={looks.plainLabel}>{renderTick}</Text>
      </View>
    )
  }

  const isButtons = kind == 'buttons'

  if (isButtons) {
    return <View style={looks.copies}>{copyIds.map(renderButtonCopy)}</View>
  }

  return <View style={looks.copies}>{copyIds.map(renderPlainCopy)}</View>
}

export function BenchmarkScreen() {
  const nextRunId = useRef(0)
  const [request, setRequest] = useState<FrameSampleRequest | null>(null)
  const [sampleKind, setSampleKind] = useState<SampleKind | null>(null)
  const [storedReports, setStoredReports] = useState<StoredReports>({
    buttons: null,
    views: null,
  })
  const frameSample = useFrameSample(request)
  const finishedSample = readFinishedSample(
    request,
    frameSample.frameReport,
    sampleKind,
  )

  function saveFinishedSample(sample: FinishedSample | null) {
    const isMissing = sample == null

    if (isMissing) {
      return
    }

    const savedSample = sample

    function writeStoredReport(previous: StoredReports) {
      const isButtons = savedSample.kind == 'buttons'

      if (isButtons) {
        return {
          buttons: savedSample.report,
          views: previous.views,
        }
      }

      return {
        buttons: previous.buttons,
        views: savedSample.report,
      }
    }

    setStoredReports(writeStoredReport)
    setRequest(null)
    setSampleKind(null)
  }

  saveFinishedSample(finishedSample)

  function startSample(kind: SampleKind) {
    const isBusy = request != null

    if (isBusy) {
      return
    }

    const runId = nextRunId.current + 1
    nextRunId.current = runId
    setSampleKind(kind)
    setRequest({ runId })
  }

  function handleRunButtonsPress() {
    startSample('buttons')
  }

  function handleRunViewsPress() {
    startSample('views')
  }

  function pickButtonsLabel() {
    const isThisRunning = sampleKind == 'buttons'

    if (isThisRunning) {
      return en.running
    }

    return en.runButtons
  }

  function pickViewsLabel() {
    const isThisRunning = sampleKind == 'views'

    if (isThisRunning) {
      return en.running
    }

    return en.runViews
  }

  function renderCopies() {
    const isHidden = sampleKind == null

    if (isHidden) {
      return null
    }

    return <CopyList kind={sampleKind} renderTick={frameSample.renderTick} />
  }

  const buttonsLabel = pickButtonsLabel()
  const viewsLabel = pickViewsLabel()
  const isSampling = request != null
  const fewestKit = findFewestPackages(KIT_WEIGHTS)

  return (
    <View style={looks.page}>
      <Text style={looks.title}>{en.benchmarkTitle}</Text>
      <Text style={looks.paragraph}>{en.benchmarkBody}</Text>
      <Text style={looks.limit}>{en.benchmarkLimit}</Text>
      <Text style={looks.cardTitle}>{en.weightTitle}</Text>
      <Text style={looks.paragraph}>{en.weightBody}</Text>

      <View style={looks.weights}>{KIT_WEIGHTS.map(renderWeightRow)}</View>

      {renderFewestLine(fewestKit)}

      <View style={looks.actions}>
        <Button
          isDisabled={isSampling}
          label={buttonsLabel}
          variant="primary"
          onPress={handleRunButtonsPress}
        />
        <Button
          isDisabled={isSampling}
          label={viewsLabel}
          variant="outline"
          onPress={handleRunViewsPress}
        />
      </View>

      <View style={looks.reports}>
        <ReportCard report={storedReports.buttons} title={en.buttonResult} />
        <ReportCard report={storedReports.views} title={en.viewResult} />
      </View>

      {renderCopies()}
    </View>
  )
}

const looks = StyleSheet.create({
  page: {
    width: '100%',
    maxWidth: pageMaxWidth,
    alignSelf: 'center',
    gap: pageGap,
  },
  title: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
  },
  paragraph: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
  limit: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  weights: {
    gap: theme.dialogGap,
  },
  weightRow: {
    gap: theme.captionGap,
  },
  weightFigures: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  note: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  reports: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.dialogGap,
  },
  card: {
    width: cardWidth,
    gap: theme.captionGap,
    padding: theme.dialogPadding,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
  },
  cardTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  waiting: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  thread: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  reading: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  copies: {
    gap: theme.actionGap,
    alignItems: 'flex-start',
  },
  plainCopy: {
    height: theme.controlHeight,
    paddingHorizontal: theme.buttonPaddingHorizontal,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
    justifyContent: 'center',
  },
  plainLabel: {
    color: theme.secondaryForeground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
