import { CrossFade } from 'base-native/cross-fade'
import { design } from 'base-native/design'
import { PageHeader } from 'base-native/page-header'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/page-header.json'
import { docsColors } from '@/docs/docs-colors'

interface Task {
  name: string
  isDone: boolean
}

export function PageHeaderShowcase() {
  const [isAllDone, setIsAllDone] = useState(false)
  const [isShowingOpenOnly, setIsShowingOpenOnly] = useState(false)

  const tasks = copy.showcaseTasks.map(function applyCompletion(task) {
    return { name: task.name, isDone: task.isDone || isAllDone }
  })

  const shownTasks = tasks.filter(function isShown(task) {
    return isShowingOpenOnly == false || task.isDone == false
  })

  const supporting = pickSupporting(isAllDone)
  const primaryLabel = pickPrimaryLabel(isAllDone)
  const secondaryLabel = pickSecondaryLabel(isShowingOpenOnly)

  function toggleAllDone() {
    setIsAllDone(isAllDone == false)
  }

  function toggleOpenOnly() {
    setIsShowingOpenOnly(isShowingOpenOnly == false)
  }

  return (
    <View style={looks.sheet}>
      <PageHeader
        crumbs={copy.showcaseCrumbs}
        entrance="none"
        layout="simple"
        onPrimaryPress={toggleAllDone}
        onSecondaryPress={toggleOpenOnly}
        picture={null}
        primaryLabel={primaryLabel}
        secondaryLabel={secondaryLabel}
        description={supporting}
        title={copy.showcaseTitle}
      />

      <CrossFade name={`${isAllDone} ${isShowingOpenOnly}`}>
        <View style={looks.tasks}>
          {shownTasks.map(showTask)}

          {shownTasks.length == 0 && (
            <Text style={looks.state}>{copy.showcaseNothingOpen}</Text>
          )}
        </View>
      </CrossFade>
    </View>
  )
}

function showTask(task: Task) {
  return (
    <View key={task.name} style={looks.task}>
      <Text style={looks.name}>{task.name}</Text>
      <Text style={looks.state}>{pickTaskState(task.isDone)}</Text>
    </View>
  )
}

function pickTaskState(isDone: boolean) {
  if (isDone) {
    return copy.showcaseDone
  }

  return copy.showcaseOpen
}

function pickSupporting(isAllDone: boolean) {
  if (isAllDone) {
    return copy.showcaseDoneLine
  }

  return copy.showcaseOpenLine
}

function pickPrimaryLabel(isAllDone: boolean) {
  if (isAllDone) {
    return copy.showcaseReopen
  }

  return copy.showcaseComplete
}

function pickSecondaryLabel(isShowingOpenOnly: boolean) {
  if (isShowingOpenOnly) {
    return copy.showcaseShowAll
  }

  return copy.showcaseShowOpen
}

const looks = StyleSheet.create({
  sheet: {
    width: '100%',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  // Holds three rows, so filtering does not move the sheet.
  tasks: {
    minHeight: 148,
    gap: 16,
    padding: 24,
  },
  task: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  name: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
  state: {
    color: design.mutedForeground,
    fontSize: 14,
  },
})
