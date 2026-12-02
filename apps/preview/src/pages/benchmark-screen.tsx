import { Button as ExpoButton, Host } from '@expo/ui'
import { defaultConfig as tamaguiDefaults } from '@tamagui/config/v6'
import { Button, type ButtonVariant } from 'base-native/button'
import { theme } from 'base-native/theme'
import { useCallback, useEffect, useRef, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button as PaperButton, PaperProvider } from 'react-native-paper'
import {
  createTamagui,
  Button as TamaguiButton,
  TamaguiProvider,
} from 'tamagui'

import {
  type DeviceReading,
  readNativeReadings,
} from '../benchmark/device-readings'
import type { FrameReport } from '../benchmark/frame-report'
import type { SampleKind } from '../benchmark/sample-kind'
import {
  type FrameSampleRequest,
  useFrameSample,
} from '../benchmark/use-frame-sample'
import en from '../en.json'

const copyCount = 200
const pageGap = 28
const pageMaxWidth = 1040
const headingGap = 8
const galleryTamagui = createTamagui(tamaguiDefaults)

interface StoredReports {
  buttons: FrameReport | null
  paper: FrameReport | null
  tamagui: FrameReport | null
  expoUi: FrameReport | null
  views: FrameReport | null
}

interface SampleRun {
  kind: SampleKind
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

interface FigureReading {
  label: string
  reading: string
}

interface SampleFiguresProps {
  report: FrameReport | null
}

interface NativeFiguresProps {
  readings: readonly DeviceReading[]
}

interface SampleRowProps {
  run: SampleRun
  report: FrameReport | null
  readings: readonly DeviceReading[]
  runningKind: SampleKind | null
  isSampling: boolean
  onStart: (kind: SampleKind) => void
}

interface CopyListProps {
  kind: SampleKind
  renderTick: number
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
    title: en.baseNativeResult,
    variant: 'primary',
  },
  {
    kind: 'paper',
    title: en.paperResult,
    variant: 'outline',
  },
  {
    kind: 'tamagui',
    title: en.tamaguiResult,
    variant: 'outline',
  },
  {
    kind: 'expoUi',
    title: en.expoUiResult,
    variant: 'outline',
  },
  {
    kind: 'views',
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

  return en.runSample
}

function readMilliseconds(duration: number) {
  const rounded = duration.toFixed(1)

  return `${rounded} ms`
}

function showFigure(figure: FigureReading) {
  return (
    <View key={figure.label} style={looks.figure}>
      <Text style={looks.figureLabel}>{figure.label}</Text>
      <Text style={looks.figureReading}>{figure.reading}</Text>
    </View>
  )
}

function readFigures(report: FrameReport): FigureReading[] {
  const medianReading = readMilliseconds(report.medianFrameMilliseconds)
  const maxReading = readMilliseconds(report.maxFrameMilliseconds)

  return [
    { label: en.medianLabel, reading: medianReading },
    { label: en.maxLabel, reading: maxReading },
    { label: en.sampleCountLabel, reading: String(report.sampleCount) },
    { label: en.droppedLabel, reading: String(report.droppedFrameCount) },
  ]
}

function SampleFigures({ report }: SampleFiguresProps) {
  const isWaiting = report == null

  if (isWaiting) {
    return <Text style={looks.waiting}>{en.waitingResult}</Text>
  }

  const figures = readFigures(report)

  return <View style={looks.figures}>{figures.map(showFigure)}</View>
}

function readDeviceName(reading: DeviceReading) {
  switch (reading.device) {
    case 'iosSimulator':
      return en.iosSimulatorName
    case 'androidEmulator':
      return en.androidEmulatorName
  }
}

function readGpuLabel(reading: DeviceReading) {
  switch (reading.device) {
    case 'iosSimulator':
      return en.iosNativeGpuLabel
    case 'androidEmulator':
      return en.androidNativeGpuLabel
  }
}

function showNativeReading(reading: DeviceReading) {
  const figures = [
    {
      label: en.nativeCpuLabel,
      reading: `${reading.cpuPercent.toFixed(1)}%`,
    },
    {
      label: readGpuLabel(reading),
      reading: readMilliseconds(reading.renderFrameMilliseconds),
    },
  ]

  return (
    <View key={reading.device} style={looks.nativeReading}>
      <Text style={looks.nativeDevice}>
        {`${readDeviceName(reading)} · ${en.releaseBuild}`}
      </Text>
      <View style={looks.figures}>{figures.map(showFigure)}</View>
    </View>
  )
}

function NativeFigures({ readings }: NativeFiguresProps) {
  const isEmpty = readings.length == 0

  if (isEmpty) {
    return <Text style={looks.waiting}>{en.nativeReadingUnavailable}</Text>
  }

  return (
    <View style={looks.nativeReadings}>
      <Text style={looks.nativeTitle}>{en.nativeReadingsTitle}</Text>
      {readings.map(showNativeReading)}
    </View>
  )
}

function SampleRow({
  run,
  report,
  readings,
  runningKind,
  isSampling,
  onStart,
}: SampleRowProps) {
  return (
    <View style={looks.row}>
      <View style={looks.rowHead}>
        <Text style={looks.rowName}>{run.title}</Text>
        <SampleRunButton
          isSampling={isSampling}
          onStart={onStart}
          run={run}
          runningKind={runningKind}
        />
      </View>

      <SampleFigures report={report} />
      <NativeFigures readings={readings} />
    </View>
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

interface BenchmarkScreenProps {
  profileKind?: SampleKind | null
}

export function BenchmarkScreen({ profileKind = null }: BenchmarkScreenProps) {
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

  const startSample = useCallback(
    function startSample(kind: SampleKind) {
      const isBusy = request != null

      if (isBusy) {
        return
      }

      const runId = nextRunId.current + 1
      nextRunId.current = runId
      setSampleKind(kind)
      setRequest({ runId })
    },
    [request],
  )

  useEffect(
    function repeatProfileSample() {
      const isIdle = profileKind == null || request != null

      if (isIdle) {
        return
      }

      const timer = setTimeout(function startNextSample() {
        startSample(profileKind)
      }, 100)

      return function cancelNextSample() {
        clearTimeout(timer)
      }
    },
    [profileKind, request, startSample],
  )

  const isSampling = request != null

  function renderCopies() {
    const isHidden = sampleKind == null

    if (isHidden) {
      return null
    }

    return <CopyList kind={sampleKind} renderTick={frameSample.renderTick} />
  }

  function renderSampleRow(run: SampleRun) {
    const report = readStoredReport(storedReports, run.kind)

    return (
      <SampleRow
        key={run.kind}
        isSampling={isSampling}
        onStart={startSample}
        readings={readNativeReadings(run.kind)}
        report={report}
        run={run}
        runningKind={sampleKind}
      />
    )
  }

  return (
    <View style={looks.page}>
      <View style={looks.heading}>
        <Text style={looks.title}>{en.benchmarkTitle}</Text>
        <Text style={looks.paragraph}>{en.benchmarkBody}</Text>
        {profileKind == null ? null : (
          <Text style={looks.limit}>
            {`${en.benchmarkProfiling} · ${profileKind}`}
          </Text>
        )}
      </View>

      <View style={looks.table}>{SAMPLE_RUNS.map(renderSampleRow)}</View>

      <View style={looks.notes}>
        <Text style={looks.limit}>{en.benchmarkLimit}</Text>
        <Text style={looks.limit}>{en.nativeReadingsLimit}</Text>
        <Text style={looks.limit}>{en.nativeWindLimit}</Text>
        <Text style={looks.limit}>{en.tamaguiRuntimeLimit}</Text>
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
  heading: {
    gap: headingGap,
    maxWidth: 640,
  },
  title: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  paragraph: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
    lineHeight: 24,
  },
  table: {
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  row: {
    gap: 10,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  rowHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  rowName: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '600',
  },
  figures: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
  },
  figure: {
    gap: 2,
    minWidth: 88,
  },
  figureLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  figureReading: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
  waiting: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  nativeReadings: {
    gap: 6,
    marginTop: 4,
  },
  nativeTitle: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  nativeReading: {
    gap: 4,
  },
  nativeDevice: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  notes: {
    gap: 8,
    maxWidth: 640,
  },
  limit: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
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
