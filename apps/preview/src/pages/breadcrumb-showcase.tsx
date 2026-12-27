import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'base-native/breadcrumb'
import { design } from 'base-native/design'
import { Fragment, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/breadcrumb.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface FolderRowProps {
  name: string
  hasLineAbove: boolean
  onOpen: (name: string) => void
}

export function BreadcrumbShowcase() {
  const [depth, setDepth] = useState(3)
  const trail = copy.showcaseTrail.slice(0, depth)
  const earlierSteps = trail.slice(0, -1)
  const currentStep = trail[trail.length - 1]

  function showEarlierStep(step: { name: string }, position: number) {
    function goToStep() {
      setDepth(position + 1)
    }

    return (
      <Fragment key={step.name}>
        <BreadcrumbItem>
          <BreadcrumbLink onPress={goToStep}>{step.name}</BreadcrumbLink>
        </BreadcrumbItem>

        <BreadcrumbSeparator />
      </Fragment>
    )
  }

  function openNextFolder() {
    setDepth(depth + 1)
  }

  function showRow(rowName: string, position: number) {
    const nextStep = copy.showcaseTrail[depth]
    const hasLineAbove = position > 0

    if (nextStep != null && nextStep.name == rowName) {
      return (
        <FolderRow
          hasLineAbove={hasLineAbove}
          key={rowName}
          name={rowName}
          onOpen={openNextFolder}
        />
      )
    }

    return (
      <Text key={rowName} style={[looks.file, hasLineAbove && looks.lineAbove]}>
        {rowName}
      </Text>
    )
  }

  return (
    <ShowcaseSheet>
      <Breadcrumb entrance="none">
        <BreadcrumbList>
          {earlierSteps.map(showEarlierStep)}

          <BreadcrumbItem>
            <BreadcrumbPage>{currentStep?.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <View style={looks.rows}>{currentStep?.rows.map(showRow)}</View>
    </ShowcaseSheet>
  )
}

function FolderRow({ name, hasLineAbove, onOpen }: FolderRowProps) {
  function handlePress() {
    onOpen(name)
  }

  return (
    <Pressable accessibilityRole="button" onPress={handlePress}>
      <Text style={[looks.folder, hasLineAbove && looks.lineAbove]}>
        {name}/
      </Text>
    </Pressable>
  )
}

const looks = StyleSheet.create({
  rows: {
    minHeight: 132,
  },
  folder: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
    paddingVertical: 12,
  },
  file: {
    color: design.mutedForeground,
    fontSize: 15,
    paddingVertical: 12,
  },
  lineAbove: {
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
})
