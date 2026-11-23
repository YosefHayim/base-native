import { Button } from 'base-native/button'
import { theme } from 'base-native/theme'
import { useEffect, useRef, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import type { FrameReport } from '../benchmark/frame-sample-logic'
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
        isDisabled={false}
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

  useEffect(
    function storeFinishedSample() {
      const isIdle = request == null

      if (isIdle) {
        return
      }

      const finishedReport = frameSample.frameReport
      const isReportMissing = finishedReport == null

      if (isReportMissing) {
        return
      }

      const isStale = finishedReport.runId != request.runId

      if (isStale) {
        return
      }

      const isKindMissing = sampleKind == null

      if (isKindMissing) {
        return
      }

      const finishedKind = sampleKind

      function writeStoredReport(previous: StoredReports) {
        const isButtons = finishedKind == 'buttons'

        if (isButtons) {
          return {
            buttons: finishedReport,
            views: previous.views,
          }
        }

        return {
          buttons: previous.buttons,
          views: finishedReport,
        }
      }

      setStoredReports(writeStoredReport)
      setRequest(null)
      setSampleKind(null)
    },
    [request, frameSample.frameReport, sampleKind],
  )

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

  return (
    <View style={looks.page}>
      <Text style={looks.title}>{en.benchmarkTitle}</Text>
      <Text style={looks.paragraph}>{en.benchmarkBody}</Text>
      <Text style={looks.limit}>{en.benchmarkLimit}</Text>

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
    gap: pageGap,
    maxWidth: pageMaxWidth,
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
