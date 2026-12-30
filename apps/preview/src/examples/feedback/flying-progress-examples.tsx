import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'
import {
  FlyingProgress,
  FlyingProgressStart,
  FlyingProgressTarget,
  type ProgressJob,
} from 'touchmade/flying-progress'
import { Icon } from 'touchmade/icon'
import { Text } from 'touchmade/text'

import copy from '@/copy/flying-progress.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { type DemoJob, useDemoJobs } from './flying-progress-demo-jobs'

const runningFilm: ProgressJob = {
  id: 'film',
  name: copy.showcaseFiles.film.name,
  status: 'running',
  progress: 0.62,
}
const runningVoice: ProgressJob = {
  id: 'voice',
  name: copy.showcaseFiles.voice.name,
  status: 'running',
  progress: null,
}
const runningPoster: ProgressJob = {
  id: 'poster',
  name: copy.showcaseFiles.poster.name,
  status: 'running',
  progress: 0.2,
}

const noJobs: ProgressJob[] = []
const oneJob = [runningFilm]
const unknownJob = [runningVoice]
const severalJobs: ProgressJob[] = [
  runningFilm,
  runningPoster,
  { ...runningPoster, id: 'cover', progress: 0.35 },
]
const readyJobs: ProgressJob[] = severalJobs.map(function finish(job) {
  return { ...job, status: 'done' }
})

export function FlyingProgressExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.wayNote} title={copy.wayTitle}>
        <ExampleCase api={copy.tabApi} name={copy.tabName} span="half">
          <ExportScreen
            exportWords={copy.tabExport}
            jobName={copy.tabJob}
            tabs={copy.tabs}
          />
        </ExampleCase>

        <ExampleCase api={copy.failApi} name={copy.failName} span="half">
          <ExportScreen
            exportWords={copy.failExport}
            failsAt={0.45}
            jobName={copy.failJob}
            tabs={copy.tabs}
          />
        </ExampleCase>

        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="full">
          <View style={styles.screenWidth}>
            <DirectionProvider direction="rtl" entrance="none">
              <ExportScreen
                exportWords={copy.hebrewExport}
                jobName={copy.hebrewJob}
                words={hebrewWords}
                tabs={copy.hebrewTabs}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.targetNote} title={copy.targetTitle}>
        <ExampleCase api={copy.idleApi} name={copy.idleName} span="third">
          <TargetAlone jobs={noJobs} />
        </ExampleCase>

        <ExampleCase api={copy.oneApi} name={copy.oneName} span="third">
          <TargetAlone jobs={oneJob} />
        </ExampleCase>

        <ExampleCase api={copy.unknownApi} name={copy.unknownName} span="third">
          <TargetAlone jobs={unknownJob} />
        </ExampleCase>

        <ExampleCase api={copy.severalApi} name={copy.severalName} span="third">
          <TargetAlone jobs={severalJobs} />
        </ExampleCase>

        <ExampleCase api={copy.readyApi} name={copy.readyName} span="third">
          <TargetAlone jobs={readyJobs} />
        </ExampleCase>

        <ExampleCase api={copy.brokenApi} name={copy.brokenName} span="third">
          <FailedTarget />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function TargetAlone({ jobs }: { jobs: readonly ProgressJob[] }) {
  return (
    <FlyingProgress jobs={jobs}>
      <FlyingProgressTarget icon="folder" label={copy.showcaseTarget} />
    </FlyingProgress>
  )
}

const failedFilm: DemoJob[] = [{ ...runningFilm, status: 'failed', step: 0.03 }]

function FailedTarget() {
  const { jobs, retry, forgetFinished } = useDemoJobs(failedFilm)

  return (
    <FlyingProgress jobs={jobs} onRetry={retry}>
      <FlyingProgressTarget
        icon="folder"
        label={copy.showcaseTarget}
        onPress={forgetFinished}
      />
    </FlyingProgress>
  )
}

interface ExportScreenProps {
  exportWords: string
  jobName: string
  tabs: { edit: string; exports: string }
  failsAt?: number
  words?: typeof hebrewWords
}

function ExportScreen({
  exportWords,
  jobName,
  tabs,
  failsAt = 2,
  words,
}: ExportScreenProps) {
  const [exportCount, setExportCount] = useState(0)
  const { jobs, start, retry, forgetFinished } = useDemoJobs()

  // Each press makes one more file.
  function handleExport() {
    setExportCount(exportCount + 1)
    start({
      id: `export ${exportCount}`,
      name: jobName,
      startId: 'export',
      status: 'running',
      progress: 0,
      step: 0.03,
      failsAt,
    })
  }

  return (
    <FlyingProgress
      icon="video"
      jobs={jobs}
      words={words ?? {}}
      onRetry={retry}
      style={styles.screen}
    >
      <View style={styles.page}>
        <FlyingProgressStart id="export">
          <Button
            entrance="none"
            icon={
              <Icon
                color="primaryForeground"
                height={18}
                name="upload"
                width={18}
              />
            }
            label={exportWords}
            onPress={handleExport}
          />
        </FlyingProgressStart>
      </View>

      <View style={styles.tabs}>
        <View style={[styles.tab, styles.openTab]}>
          <View style={styles.tabIcon}>
            <Icon height={22} name="edit" width={22} />
          </View>
          <Text style={styles.tabLabel}>{tabs.edit}</Text>
        </View>
        <FlyingProgressTarget
          icon="folder"
          label={tabs.exports}
          onPress={forgetFinished}
          showsLabel={true}
          style={styles.tab}
        />
      </View>
    </FlyingProgress>
  )
}

const hebrewWords = {
  running(count: number) {
    return `${count} בעבודה`
  },
  ready(count: number) {
    return `${count} מוכנים`
  },
  failed(count: number) {
    return `${count} נכשלו`
  },
  tryAgainHint: 'מנסה שוב את מה שנכשל',
  jobReady(name: string) {
    return `${name} מוכן`
  },
  jobFailed(name: string) {
    return `${name} נכשל`
  },
}

const styles = StyleSheet.create({
  screenWidth: {
    width: '100%',
    maxWidth: 360,
  },
  screen: {
    width: '100%',
    maxWidth: 360,
    height: 260,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 20,
    backgroundColor: design.background,
  },
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabs: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  tab: {
    flex: 1,
    paddingTop: 8,
    paddingBottom: 10,
  },
  openTab: {
    alignItems: 'center',
    gap: 2,
  },
  tabIcon: {
    height: 44,
    justifyContent: 'center',
  },
  tabLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
})
