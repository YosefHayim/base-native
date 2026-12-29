import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  FlyingProgress,
  FlyingProgressStart,
  FlyingProgressTarget,
} from 'touchmade/flying-progress'
import { Icon } from 'touchmade/icon'
import { Text } from 'touchmade/text'

import copy from '@/copy/flying-progress.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import { useDemoJobs } from './flying-progress-demo-jobs'

const files = [
  { id: 'film', icon: 'video', step: 0.025, isUnknown: false },
  { id: 'poster', icon: 'picture', step: 0.05, isUnknown: false },
  { id: 'voice', icon: 'sound-wave', step: 0.03, isUnknown: true },
] as const

export function FlyingProgressShowcase() {
  const { jobs, start, retry, forgetFinished } = useDemoJobs()

  return (
    <ShowcaseSheet>
      <FlyingProgress jobs={jobs} onRetry={retry} style={looks.room}>
        <View style={looks.heading}>
          <View style={looks.words}>
            <Text style={looks.title}>{copy.showcaseTitle}</Text>
            <Text style={looks.line}>{copy.showcaseLine}</Text>
          </View>

          <FlyingProgressTarget
            icon="folder"
            label={copy.showcaseTarget}
            onPress={forgetFinished}
          />
        </View>

        <View>
          {files.map(function showFile(file) {
            const { name, size } = copy.showcaseFiles[file.id]
            const isRunning = jobs.some(function isThisOne(job) {
              return job.id == file.id && job.status == 'running'
            })

            function handleDownload() {
              start({
                id: file.id,
                name,
                startId: file.id,
                status: 'running',
                progress: 0,
                step: file.step,
                isUnknown: file.isUnknown,
              })
            }

            return (
              <View key={file.id} style={looks.file}>
                <View style={looks.sign}>
                  <Icon height={20} name={file.icon} width={20} />
                </View>

                <View style={looks.words}>
                  <Text numberOfLines={1} style={looks.name}>
                    {name}
                  </Text>
                  <Text style={looks.line}>{size}</Text>
                </View>

                <FlyingProgressStart id={file.id}>
                  <Button
                    disabled={isRunning}
                    entrance="none"
                    icon={<Icon height={20} name="download" width={20} />}
                    label={`${copy.showcaseDownload} ${name}`}
                    onPress={handleDownload}
                    size="icon"
                    variant="outline"
                  />
                </FlyingProgressStart>
              </View>
            )
          })}
        </View>
      </FlyingProgress>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  room: {
    gap: 20,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  words: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
  file: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  sign: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: design.secondary,
  },
  name: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
})
