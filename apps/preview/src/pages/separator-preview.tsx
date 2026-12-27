import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import {
  ContentDivider,
  Separator,
  type SeparatorOrientation,
} from 'base-native/separator'
import type { ReactElement } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/separator.json'
import {
  SampleBoard,
  SampleCase,
  SampleGroup,
  type SampleSpan,
} from '@/docs/sample-case'

const HORIZONTAL_RULE = 'horizontal' as const
const VERTICAL_RULE = 'vertical' as const
const SINGLE_LINE = 'singleLine' as const
const FILLED_BAND = 'backgroundFill' as const
const HALF_SPAN: SampleSpan = 'half'
const FULL_WIDTH = '100%'
const NO_ENTRANCE = 'none' as const

type ShownDividerKind = typeof SINGLE_LINE | typeof FILLED_BAND

interface RuleCase {
  api: string
  label: string
  name: string
  orientation: SeparatorOrientation
  span: SampleSpan
}

interface DividerCase {
  api: string
  kind: ShownDividerKind
  name: string
}

interface RuleSampleProps {
  label: string
  orientation: SeparatorOrientation
}

const RULE_CASES: readonly RuleCase[] = [
  {
    api: copy.horizontalApi,
    label: copy.horizontal,
    name: copy.horizontal,
    orientation: HORIZONTAL_RULE,
    span: HALF_SPAN,
  },
  {
    api: copy.verticalApi,
    label: copy.vertical,
    name: copy.vertical,
    orientation: VERTICAL_RULE,
    span: 'third',
  },
]

const DIVIDER_CASES: readonly DividerCase[] = [
  {
    api: copy.singleLineApi,
    kind: SINGLE_LINE,
    name: copy.singleLineCaption,
  },
  {
    api: copy.filledApi,
    kind: FILLED_BAND,
    name: copy.filledBandCaption,
  },
]

function RuleSample({ label, orientation }: RuleSampleProps) {
  const isVertical = orientation == VERTICAL_RULE

  if (isVertical) {
    return (
      <View style={looks.hairline}>
        <Text style={looks.label}>{label}</Text>
        <Separator entrance={NO_ENTRANCE} orientation={orientation} />
      </View>
    )
  }

  return (
    <View style={looks.hairline}>
      <Text style={looks.label}>{label}</Text>
      <View style={looks.line}>
        <Separator entrance={NO_ENTRANCE} orientation={orientation} />
      </View>
    </View>
  )
}

function showDividerChild(kind: ShownDividerKind): ReactElement {
  const isSingleLine = kind == SINGLE_LINE

  if (isSingleLine) {
    return (
      <Button entrance={NO_ENTRANCE} label={copy.insert} variant="outline" />
    )
  }

  return <Text style={looks.bandLabel}>{copy.pinnedLabel}</Text>
}

function showRuleCase(ruleCase: RuleCase) {
  return (
    <SampleCase
      key={ruleCase.orientation}
      api={ruleCase.api}
      name={ruleCase.name}
      span={ruleCase.span}
    >
      <RuleSample label={ruleCase.label} orientation={ruleCase.orientation} />
    </SampleCase>
  )
}

function showDividerCase(dividerCase: DividerCase) {
  const dividerChild = showDividerChild(dividerCase.kind)

  return (
    <SampleCase
      key={dividerCase.kind}
      api={dividerCase.api}
      name={dividerCase.name}
      span={HALF_SPAN}
    >
      <View style={looks.band}>
        <ContentDivider variant={dividerCase.kind}>
          {dividerChild}
        </ContentDivider>
      </View>
    </SampleCase>
  )
}

export function SeparatorPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.rulesNote} title={copy.rulesTitle}>
        {RULE_CASES.map(showRuleCase)}
      </SampleGroup>

      <SampleGroup note={copy.dividersNote} title={copy.dividersTitle}>
        {DIVIDER_CASES.map(showDividerCase)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  hairline: {
    width: FULL_WIDTH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: design.actionGap,
  },
  line: {
    flex: 1,
    justifyContent: 'center',
  },
  label: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
  band: {
    width: FULL_WIDTH,
  },
  bandLabel: {
    color: design.secondaryForeground,
    fontSize: design.labelSize,
  },
})
