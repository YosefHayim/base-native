import { type ReactElement, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { ChevronDownMark, ChevronUpMark, CloseMark, PlusMark } from './marks'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

export type MarketingFaqLayout =
  | 'simple01'
  | 'simple02'
  | 'simple03'
  | 'simple04'
  | 'accordion01'
  | 'accordion02'
  | 'accordion03'
  | 'accordion04'
  | 'simpleBrand01'
  | 'simpleBrand02'
  | 'simpleBrand03'
  | 'simpleBrand04'
  | 'accordionBrand01'
  | 'accordionBrand02'
  | 'accordionBrand03'
  | 'accordionBrand04'

export interface MarketingFaqItem {
  answer: string
  id: string
  question: string
}

export interface MarketingFaqTraits {
  indicator: 'chevron' | 'plus' | 'none'
  interaction: 'simple' | 'accordion'
  isBranded: boolean
  isMultiple: boolean
  layout: 'list' | 'cards' | 'numbered' | 'split'
}

export interface MarketingFaqSectionProps {
  actionLabel?: string
  defaultOpenIds?: readonly string[]
  layout: MarketingFaqLayout
  entrance?: EntrancePreset
  eyebrow?: string
  framed?: boolean
  items: readonly MarketingFaqItem[]
  onActionPress?: () => void
  onOpenIdsChange?: (nextOpenIds: readonly string[]) => void
  openIds?: readonly string[]
  style?: StyleProp<ViewStyle>
  description?: string
  title: string
}

interface FaqActionProps {
  isBranded: boolean
  label: string
  onPress: () => void
}

interface FaqIntroProps {
  actionLabel: string | undefined
  eyebrow: string | undefined
  isBranded: boolean
  onActionPress: () => void
  supporting: string | undefined
  title: string
}

interface FaqIndicatorProps {
  isBranded: boolean
  isOpen: boolean
  kind: MarketingFaqTraits['indicator']
}

interface FaqQuestionProps {
  indicator: MarketingFaqTraits['indicator']
  isBranded: boolean
  isInteractive: boolean
  isOpen: boolean
  onToggle: () => void
  question: string
}

interface FaqAnswerProps {
  answer: string
  answerStyle: StyleProp<TextStyle>
  isBranded: boolean
}

interface FaqRowProps {
  answer: string
  index: number
  isBranded: boolean
  isOpen: boolean
  onToggle: () => void
  question: string
  traits: MarketingFaqTraits
}

function FaqAction({ isBranded, label, onPress }: FaqActionProps) {
  const looks = useLooks(describeLooks)

  return (
    <Pressable
      accessibilityRole="button"
      style={pickPair(isBranded, looks.action, looks.brandAction)}
      onPress={onPress}
    >
      <Text
        style={pickPair(isBranded, looks.actionText, looks.brandActionText)}
      >
        {label}
      </Text>
    </Pressable>
  )
}

function FaqIntro({
  actionLabel,
  eyebrow,
  isBranded,
  onActionPress,
  supporting,
  title,
}: FaqIntroProps): ReactElement {
  const looks = useLooks(describeLooks)

  return (
    <View style={pickPair(isBranded, looks.intro, looks.brandIntro)}>
      <View style={looks.introCopy}>
        {eyebrow != null && (
          <Text style={pickPair(isBranded, looks.eyebrow, looks.brandEyebrow)}>
            {eyebrow}
          </Text>
        )}
        <Text
          accessibilityRole="header"
          style={pickPair(isBranded, looks.introTitle, looks.brandIntroTitle)}
        >
          {title}
        </Text>
        {supporting != null && (
          <Text
            style={pickPair(isBranded, looks.supporting, looks.brandSupporting)}
          >
            {supporting}
          </Text>
        )}
      </View>

      {actionLabel != null && (
        <FaqAction
          isBranded={isBranded}
          label={actionLabel}
          onPress={onActionPress}
        />
      )}
    </View>
  )
}

function FaqIndicator({
  isBranded,
  isOpen,
  kind,
}: FaqIndicatorProps): ReactElement | null {
  const theme = useTheme()
  const isMissing = kind == 'none'

  if (isMissing) {
    return null
  }

  const markColor = pickPair(
    isBranded,
    theme.foreground,
    theme.primaryForeground,
  )
  const isPlus = kind == 'plus'

  if (isPlus) {
    return isOpen ? (
      <CloseMark color={markColor} />
    ) : (
      <PlusMark color={markColor} />
    )
  }

  return isOpen ? (
    <ChevronUpMark color={markColor} />
  ) : (
    <ChevronDownMark color={markColor} />
  )
}

function FaqQuestion({
  indicator,
  isBranded,
  isInteractive,
  isOpen,
  onToggle,
  question,
}: FaqQuestionProps): ReactElement {
  const looks = useLooks(describeLooks)
  const label = (
    <Text style={pickPair(isBranded, looks.question, looks.brandQuestion)}>
      {question}
    </Text>
  )
  const symbol = (
    <FaqIndicator isBranded={isBranded} isOpen={isOpen} kind={indicator} />
  )
  const lineLook = pickPair(
    isBranded,
    looks.questionLine,
    looks.brandQuestionLine,
  )

  if (isInteractive) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        style={lineLook}
        onPress={onToggle}
      >
        {label}
        {symbol}
      </Pressable>
    )
  }

  return <View style={lineLook}>{label}</View>
}

function FaqAnswer({
  answer,
  answerStyle,
  isBranded,
}: FaqAnswerProps): ReactElement {
  const looks = useLooks(describeLooks)

  return (
    <Text
      style={[
        pickPair(isBranded, looks.answer, looks.brandAnswer),
        answerStyle,
      ]}
    >
      {answer}
    </Text>
  )
}

function FaqRow({
  answer,
  index,
  isBranded,
  isOpen,
  onToggle,
  question,
  traits,
}: FaqRowProps): ReactElement {
  const looks = useLooks(describeLooks)
  const isSimple = traits.interaction == 'simple'
  const isShown = isSimple || isOpen
  const questionView = (
    <FaqQuestion
      indicator={traits.indicator}
      isBranded={isBranded}
      isInteractive={isSimple == false}
      isOpen={isOpen}
      onToggle={onToggle}
      question={question}
    />
  )
  const answerView = isShown ? (
    <FaqAnswer
      answer={answer}
      answerStyle={pickAnswerInset(traits.layout, looks)}
      isBranded={isBranded}
    />
  ) : null

  switch (traits.layout) {
    case 'list':
      return (
        <View style={pickPair(isBranded, looks.listRow, looks.brandListRow)}>
          {questionView}
          {answerView}
        </View>
      )

    case 'cards':
      return (
        <View style={pickPair(isBranded, looks.cardRow, looks.brandCardRow)}>
          {questionView}
          {answerView}
        </View>
      )

    case 'numbered':
      return (
        <View
          style={pickPair(isBranded, looks.numberedRow, looks.brandNumberedRow)}
        >
          <View style={pickPair(isBranded, looks.badge, looks.brandBadge)}>
            <Text
              style={pickPair(isBranded, looks.badgeText, looks.brandBadgeText)}
            >
              {index + 1}
            </Text>
          </View>
          <View style={looks.numberedBody}>
            {questionView}
            {answerView}
          </View>
        </View>
      )

    case 'split':
      return (
        <View style={pickPair(isBranded, looks.splitRow, looks.brandSplitRow)}>
          <View style={looks.splitQuestion}>{questionView}</View>
          <View
            style={pickPair(
              isBranded,
              looks.splitAnswer,
              looks.brandSplitAnswer,
            )}
          >
            {answerView}
          </View>
        </View>
      )
  }
}

export function MarketingFaqSection({
  actionLabel,
  defaultOpenIds,
  layout,
  entrance,
  eyebrow,
  framed: isFramed = true,
  items,
  onActionPress,
  onOpenIdsChange,
  openIds,
  style,
  description,
  title,
}: MarketingFaqSectionProps) {
  const looks = useLooks(describeLooks)
  const traits = readFaqTraits(layout)
  const panelLooks: ViewStyle[] = [
    pickPair(traits.isBranded, looks.panel, looks.brandPanel),
  ]

  if (isFramed == false) {
    panelLooks.push(looks.unframed)
  }
  const [storedOpenIds, setStoredOpenIds] = useState(
    function createStoredOpenIds() {
      return [...(defaultOpenIds ?? [])]
    },
  )
  const shownOpenIds = openIds ?? storedOpenIds

  function handleActionPress() {
    const isMissingPress = onActionPress == null

    if (isMissingPress) {
      return
    }

    onActionPress()
  }

  function handleToggle(questionId: string) {
    const nextOpenIds = pickNextFaqOpenIds(
      shownOpenIds,
      questionId,
      traits.isMultiple,
    )

    if (openIds == null) {
      setStoredOpenIds([...nextOpenIds])
    }

    if (onOpenIdsChange != null) {
      onOpenIdsChange(nextOpenIds)
    }
  }

  function showQuestion(item: MarketingFaqItem, index: number) {
    const isOpen = shownOpenIds.includes(item.id)

    return (
      <FaqRow
        key={item.id}
        answer={item.answer}
        index={index}
        isBranded={traits.isBranded}
        isOpen={isOpen}
        onToggle={function toggleQuestion() {
          handleToggle(item.id)
        }}
        question={item.question}
        traits={traits}
      />
    )
  }

  return (
    <Entrance preset={entrance ?? 'rise'} style={[looks.section, style]}>
      <View style={panelLooks}>
        <FaqIntro
          actionLabel={actionLabel}
          eyebrow={eyebrow}
          isBranded={traits.isBranded}
          onActionPress={handleActionPress}
          supporting={description}
          title={title}
        />
        <View style={pickRowsLook(traits.layout, looks)}>
          {items.map(showQuestion)}
        </View>
      </View>
    </Entrance>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    section: {
      width: '100%',
    },
    panel: {
      width: '100%',
      gap: theme.dialogGap,
      padding: theme.dialogPadding,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.card,
    },
    unframed: {
      padding: 0,
      borderWidth: 0,
      borderRadius: 0,
      backgroundColor: theme.background,
    },
    brandPanel: {
      width: '100%',
      gap: theme.dialogGap,
      padding: theme.dialogPadding,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.primary,
    },
    intro: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      gap: theme.dialogGap,
    },
    brandIntro: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      gap: theme.dialogGap,
    },
    introCopy: {
      flexBasis: 220,
      flexGrow: 1,
      flexShrink: 1,
      gap: theme.captionGap,
    },
    eyebrow: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    brandEyebrow: {
      color: theme.primaryForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    introTitle: {
      color: theme.foreground,
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
    },
    brandIntroTitle: {
      color: theme.primaryForeground,
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
    },
    supporting: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    brandSupporting: {
      color: theme.primaryForeground,
      fontSize: theme.labelSize,
    },
    action: {
      paddingHorizontal: theme.buttonPaddingHorizontal,
      paddingVertical: theme.buttonPaddingExtraSmall,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
    },
    brandAction: {
      paddingHorizontal: theme.buttonPaddingHorizontal,
      paddingVertical: theme.buttonPaddingExtraSmall,
      borderWidth: 1,
      borderColor: theme.primaryForeground,
      borderRadius: theme.radiusMedium,
    },
    actionText: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    brandActionText: {
      color: theme.primaryForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    rowsList: {
      width: '100%',
    },
    rowsCards: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
    rowsNumbered: {
      width: '100%',
      gap: theme.actionGap,
    },
    rowsSplit: {
      width: '100%',
      gap: theme.captionGap,
    },
    listRow: {
      width: '100%',
      gap: theme.captionGap,
      paddingVertical: theme.buttonPaddingSmall,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    brandListRow: {
      width: '100%',
      gap: theme.captionGap,
      paddingVertical: theme.buttonPaddingSmall,
      borderBottomWidth: 1,
      borderBottomColor: theme.primaryForeground,
    },
    cardRow: {
      width: '48%',
      minWidth: 240,
      gap: theme.captionGap,
      padding: theme.buttonPaddingSmall,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.card,
    },
    brandCardRow: {
      width: '48%',
      minWidth: 240,
      gap: theme.captionGap,
      padding: theme.buttonPaddingSmall,
      borderWidth: 1,
      borderColor: theme.primaryForeground,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.primary,
    },
    numberedRow: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.dialogGap,
      paddingVertical: theme.buttonPaddingSmall,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    brandNumberedRow: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.dialogGap,
      paddingVertical: theme.buttonPaddingSmall,
      borderBottomWidth: 1,
      borderBottomColor: theme.primaryForeground,
    },
    badge: {
      width: theme.controlHeight,
      height: theme.controlHeight,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    brandBadge: {
      width: theme.controlHeight,
      height: theme.controlHeight,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.primaryForeground,
    },
    badgeText: {
      color: theme.secondaryForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    brandBadgeText: {
      color: theme.primary,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    numberedBody: {
      flexGrow: 1,
      flexShrink: 1,
      gap: theme.captionGap,
    },
    splitRow: {
      width: '100%',
      flexDirection: 'row',
      gap: theme.dialogGap,
      paddingVertical: theme.buttonPaddingSmall,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    brandSplitRow: {
      width: '100%',
      flexDirection: 'row',
      gap: theme.dialogGap,
      paddingVertical: theme.buttonPaddingSmall,
      borderBottomWidth: 1,
      borderBottomColor: theme.primaryForeground,
    },
    splitQuestion: {
      flexGrow: 1,
      flexShrink: 1,
    },
    splitAnswer: {
      flexGrow: 2,
      flexShrink: 2,
      paddingLeft: theme.dialogGap,
      borderLeftWidth: 1,
      borderLeftColor: theme.border,
    },
    brandSplitAnswer: {
      flexGrow: 2,
      flexShrink: 2,
      paddingLeft: theme.dialogGap,
      borderLeftWidth: 1,
      borderLeftColor: theme.primaryForeground,
    },
    questionLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.actionGap,
    },
    brandQuestionLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.actionGap,
    },
    question: {
      flexShrink: 1,
      color: theme.foreground,
      fontSize: theme.bodySize,
      fontWeight: '500',
    },
    brandQuestion: {
      flexShrink: 1,
      color: theme.primaryForeground,
      fontSize: theme.bodySize,
      fontWeight: '500',
    },
    answer: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      lineHeight: 20,
    },
    brandAnswer: {
      color: theme.primaryForeground,
      fontSize: theme.labelSize,
      lineHeight: 20,
    },
    answerList: {
      paddingRight: theme.dialogGap,
    },
    answerCard: {
      paddingLeft: theme.actionGap,
    },
    answerNumbered: {
      paddingRight: theme.actionGap,
    },
    answerSplit: {
      paddingRight: theme.actionGap,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickAnswerInset(layout: MarketingFaqTraits['layout'], looks: Looks) {
  switch (layout) {
    case 'list':
      return looks.answerList

    case 'cards':
      return looks.answerCard

    case 'numbered':
      return looks.answerNumbered

    case 'split':
      return looks.answerSplit
  }
}

function pickPair<T>(isBranded: boolean, plain: T, branded: T): T {
  if (isBranded) {
    return branded
  }

  return plain
}

function pickRowsLook(layout: MarketingFaqTraits['layout'], looks: Looks) {
  switch (layout) {
    case 'list':
      return looks.rowsList

    case 'cards':
      return looks.rowsCards

    case 'numbered':
      return looks.rowsNumbered

    case 'split':
      return looks.rowsSplit
  }
}

export function pickNextFaqOpenIds(
  current: readonly string[],
  questionId: string,
  isMultiple: boolean,
): readonly string[] {
  const isAlreadyOpen = current.includes(questionId)

  if (isMultiple) {
    const withoutQuestion = current.filter(function keepOtherQuestion(openId) {
      return openId != questionId
    })

    if (isAlreadyOpen) {
      return withoutQuestion
    }

    return [...current, questionId]
  }

  if (isAlreadyOpen) {
    return []
  }

  return [questionId]
}

export function readFaqTraits(design: MarketingFaqLayout): MarketingFaqTraits {
  return FAQ_TRAITS[design]
}

const FAQ_TRAITS: Readonly<Record<MarketingFaqLayout, MarketingFaqTraits>> = {
  simple01: {
    indicator: 'none',
    interaction: 'simple',
    isBranded: false,
    isMultiple: false,
    layout: 'list',
  },
  simple02: {
    indicator: 'none',
    interaction: 'simple',
    isBranded: false,
    isMultiple: false,
    layout: 'cards',
  },
  simple03: {
    indicator: 'none',
    interaction: 'simple',
    isBranded: false,
    isMultiple: false,
    layout: 'numbered',
  },
  simple04: {
    indicator: 'none',
    interaction: 'simple',
    isBranded: false,
    isMultiple: false,
    layout: 'split',
  },
  accordion01: {
    indicator: 'chevron',
    interaction: 'accordion',
    isBranded: false,
    isMultiple: false,
    layout: 'list',
  },
  accordion02: {
    indicator: 'plus',
    interaction: 'accordion',
    isBranded: false,
    isMultiple: true,
    layout: 'cards',
  },
  accordion03: {
    indicator: 'chevron',
    interaction: 'accordion',
    isBranded: false,
    isMultiple: false,
    layout: 'numbered',
  },
  accordion04: {
    indicator: 'plus',
    interaction: 'accordion',
    isBranded: false,
    isMultiple: true,
    layout: 'split',
  },
  simpleBrand01: {
    indicator: 'none',
    interaction: 'simple',
    isBranded: true,
    isMultiple: false,
    layout: 'list',
  },
  simpleBrand02: {
    indicator: 'none',
    interaction: 'simple',
    isBranded: true,
    isMultiple: false,
    layout: 'cards',
  },
  simpleBrand03: {
    indicator: 'none',
    interaction: 'simple',
    isBranded: true,
    isMultiple: false,
    layout: 'numbered',
  },
  simpleBrand04: {
    indicator: 'none',
    interaction: 'simple',
    isBranded: true,
    isMultiple: false,
    layout: 'split',
  },
  accordionBrand01: {
    indicator: 'chevron',
    interaction: 'accordion',
    isBranded: true,
    isMultiple: false,
    layout: 'list',
  },
  accordionBrand02: {
    indicator: 'plus',
    interaction: 'accordion',
    isBranded: true,
    isMultiple: true,
    layout: 'cards',
  },
  accordionBrand03: {
    indicator: 'chevron',
    interaction: 'accordion',
    isBranded: true,
    isMultiple: false,
    layout: 'numbered',
  },
  accordionBrand04: {
    indicator: 'plus',
    interaction: 'accordion',
    isBranded: true,
    isMultiple: true,
    layout: 'split',
  },
}

prepareLooks(describeLooks)
