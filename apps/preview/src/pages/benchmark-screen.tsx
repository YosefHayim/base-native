import { Button as ExpoButton, Host } from '@expo/ui'
import { defaultConfig as tamaguiDefaults } from '@tamagui/config/v6'
import { Button, type ButtonVariant } from 'base-native/button'
import { theme } from 'base-native/theme'
import { useRef, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button as PaperButton, PaperProvider } from 'react-native-paper'
import {
  createTamagui,
  Button as TamaguiButton,
  TamaguiProvider,
} from 'tamagui'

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
const galleryTamagui = createTamagui(tamaguiDefaults)

type SampleKind = 'buttons' | 'paper' | 'tamagui' | 'expoUi' | 'views'

interface StoredReports {
  buttons: FrameReport | null
  paper: FrameReport | null
  tamagui: FrameReport | null
  expoUi: FrameReport | null
  views: FrameReport | null
}

interface SampleRun {
  kind: SampleKind
  idleLabel: string
  title: string
  variant: ButtonVariant
}

interface SampleRunButtonProps {
  run: SampleRun
  runningKind: SampleKind | null
  isSampling: boolean
  onStart: (kind: SampleKind) => void
}

interface CopiesProps {
  renderTick: number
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

const SAMPLE_RUNS: SampleRun[] = [
  {
    kind: 'buttons',
    idleLabel: en.runBaseNative,
    title: en.baseNativeResult,
    variant: 'primary',
  },
  {
    kind: 'paper',
    idleLabel: en.runPaper,
    title: en.paperResult,
    variant: 'outline',
  },
  {
    kind: 'tamagui',
    idleLabel: en.runTamagui,
    title: en.tamaguiResult,
    variant: 'outline',
  },
  {
    kind: 'expoUi',
    idleLabel: en.runExpoUi,
    title: en.expoUiResult,
    variant: 'outline',
  },
  {
    kind: 'views',
    idleLabel: en.runViews,
    title: en.viewResult,
    variant: 'outline',
  },
]

function readStoredReport(
  reports: StoredReports,
  kind: SampleKind,
): FrameReport | null {
  switch (kind) {
    case 'buttons':
      return reports.buttons
    case 'paper':
      return reports.paper
    case 'tamagui':
      return reports.tamagui
    case 'expoUi':
      return reports.expoUi
    case 'views':
      return reports.views
  }
}

function pickRunLabel(run: SampleRun, runningKind: SampleKind | null) {
  const isThisRunning = runningKind == run.kind

  if (isThisRunning) {
    return en.running
  }

  return run.idleLabel
}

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

function SampleRunButton({
  run,
  runningKind,
  isSampling,
  onStart,
}: SampleRunButtonProps) {
  function handlePress() {
    onStart(run.kind)
  }

  const label = pickRunLabel(run, runningKind)

  return (
    <Button
      isDisabled={isSampling}
      label={label}
      variant={run.variant}
      onPress={handlePress}
    />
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

function BaseNativeCopies({ renderTick }: CopiesProps) {
  const buttonLabel = `${en.buttonLink} ${renderTick}`

  function renderCopy(copyId: number) {
    return (
      <Button
        key={copyId}
        label={buttonLabel}
        variant="primary"
        onPress={ignorePress}
      />
    )
  }

  return <View style={looks.copies}>{copyIds.map(renderCopy)}</View>
}

function PaperCopies({ renderTick }: CopiesProps) {
  const buttonLabel = `${en.buttonLink} ${renderTick}`

  function renderCopy(copyId: number) {
    return (
      <PaperButton key={copyId} mode="contained" onPress={ignorePress}>
        {buttonLabel}
      </PaperButton>
    )
  }

  return (
    <PaperProvider>
      <View style={looks.copies}>{copyIds.map(renderCopy)}</View>
    </PaperProvider>
  )
}

function TamaguiCopies({ renderTick }: CopiesProps) {
  const buttonLabel = `${en.buttonLink} ${renderTick}`

  function renderCopy(copyId: number) {
    return (
      <TamaguiButton key={copyId} onPress={ignorePress}>
        {buttonLabel}
      </TamaguiButton>
    )
  }

  return (
    <TamaguiProvider config={galleryTamagui} defaultTheme="light">
      <View style={looks.copies}>{copyIds.map(renderCopy)}</View>
    </TamaguiProvider>
  )
}

function ExpoUiCopies({ renderTick }: CopiesProps) {
  const buttonLabel = `${en.buttonLink} ${renderTick}`

  function renderCopy(copyId: number) {
    return (
      <ExpoButton
        key={copyId}
        label={buttonLabel}
        variant="filled"
        onPress={ignorePress}
      />
    )
  }

  return <Host style={looks.copies}>{copyIds.map(renderCopy)}</Host>
}

function PlainCopies({ renderTick }: CopiesProps) {
  function renderCopy(copyId: number) {
    return (
      <View key={copyId} style={looks.plainCopy}>
        <Text style={looks.plainLabel}>{renderTick}</Text>
      </View>
    )
  }

  return <View style={looks.copies}>{copyIds.map(renderCopy)}</View>
}

function CopyList({ kind, renderTick }: CopyListProps) {
  switch (kind) {
    case 'buttons':
      return <BaseNativeCopies renderTick={renderTick} />
    case 'paper':
      return <PaperCopies renderTick={renderTick} />
    case 'tamagui':
      return <TamaguiCopies renderTick={renderTick} />
    case 'expoUi':
      return <ExpoUiCopies renderTick={renderTick} />
    case 'views':
      return <PlainCopies renderTick={renderTick} />
  }
}

export function BenchmarkScreen() {
  const nextRunId = useRef(0)
  const [request, setRequest] = useState<FrameSampleRequest | null>(null)
  const [sampleKind, setSampleKind] = useState<SampleKind | null>(null)
  const [storedReports, setStoredReports] = useState<StoredReports>({
    buttons: null,
    paper: null,
    tamagui: null,
    expoUi: null,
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

    function writeStoredReport(previous: StoredReports): StoredReports {
      switch (savedSample.kind) {
        case 'buttons':
          return { ...previous, buttons: savedSample.report }
        case 'paper':
          return { ...previous, paper: savedSample.report }
        case 'tamagui':
          return { ...previous, tamagui: savedSample.report }
        case 'expoUi':
          return { ...previous, expoUi: savedSample.report }
        case 'views':
          return { ...previous, views: savedSample.report }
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

  const isSampling = request != null
  const fewestKit = findFewestPackages(KIT_WEIGHTS)

  function renderCopies() {
    const isHidden = sampleKind == null

    if (isHidden) {
      return null
    }

    return <CopyList kind={sampleKind} renderTick={frameSample.renderTick} />
  }

  function renderSampleRun(run: SampleRun) {
    return (
      <SampleRunButton
        key={run.kind}
        run={run}
        runningKind={sampleKind}
        isSampling={isSampling}
        onStart={startSample}
      />
    )
  }

  function renderReportCard(run: SampleRun) {
    const report = readStoredReport(storedReports, run.kind)

    return <ReportCard key={run.kind} report={report} title={run.title} />
  }

  return (
    <View style={looks.page}>
      <Text style={looks.title}>{en.benchmarkTitle}</Text>
      <Text style={looks.paragraph}>{en.benchmarkBody}</Text>
      <Text style={looks.limit}>{en.benchmarkLimit}</Text>
      <Text style={looks.limit}>{en.nativeWindLimit}</Text>
      <Text style={looks.limit}>{en.tamaguiRuntimeLimit}</Text>
      <Text style={looks.cardTitle}>{en.weightTitle}</Text>
      <Text style={looks.paragraph}>{en.weightBody}</Text>

      <View style={looks.weights}>{KIT_WEIGHTS.map(renderWeightRow)}</View>

      {renderFewestLine(fewestKit)}

      <View style={looks.actions}>{SAMPLE_RUNS.map(renderSampleRun)}</View>

      <View style={looks.reports}>{SAMPLE_RUNS.map(renderReportCard)}</View>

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
