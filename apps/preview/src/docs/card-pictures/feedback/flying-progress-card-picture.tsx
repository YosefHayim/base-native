import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import {
  FlyingProgress,
  FlyingProgressStart,
  FlyingProgressTarget,
} from 'touchmade/flying-progress'

import copy from '@/copy/flying-progress.json'
import { useDemoJobs } from '@/examples/feedback/flying-progress-demo-jobs'

export function FlyingProgressCardPicture() {
  const { jobs, start, forgetFinished } = useDemoJobs()

  function handleExport() {
    start({
      id: 'film',
      name: copy.tabJob,
      startId: 'export',
      status: 'running',
      progress: 0,
      step: 0.08,
    })
  }

  return (
    <FlyingProgress icon="video" jobs={jobs} style={styles.screen}>
      <View style={styles.top}>
        <FlyingProgressTarget
          icon="folder"
          label={copy.tabs.exports}
          onPress={forgetFinished}
        />
      </View>

      <View style={styles.bottom}>
        <FlyingProgressStart id="export">
          <Button
            entrance="none"
            label={copy.tabExport}
            onPress={handleExport}
          />
        </FlyingProgressStart>
      </View>
    </FlyingProgress>
  )
}

const styles = StyleSheet.create({
  screen: {
    width: 216,
    height: 140,
    alignSelf: 'center',
    justifyContent: 'space-between',
  },
  top: {
    alignItems: 'flex-end',
  },
  bottom: {
    alignItems: 'flex-start',
  },
})
