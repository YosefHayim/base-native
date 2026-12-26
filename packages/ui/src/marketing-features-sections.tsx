import { useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'
import { Path, Svg } from 'react-native-svg'

import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

export type FeatureDesign =
  | 'alternating01'
  | 'alternating02'
  | 'alternating03'
  | 'alternating04'
  | 'simpleIcons01'
  | 'simpleIcons02'
  | 'simpleIcons03'
  | 'simpleIcons04'
  | 'iconsAndImage01'
  | 'iconsAndImage02'
  | 'iconsAndImage03'
  | 'iconsAndImage04'
  | 'iconCards01'
  | 'iconCards02'
  | 'centerMockup01'
  | 'centerMockup02'
  | 'iconsAndMockup01'
  | 'iconsAndMockup02'
  | 'iconsAndMockup03'
  | 'iconsAndMockup04'
  | 'iconsAndMockup05'
  | 'iconsAndMockup06'
  | 'iconsAndMockup07'
  | 'iconsAndMockup08'
  | 'largeScreenMockup01'
  | 'largeScreenMockup02'
  | 'tabsMockup01'
  | 'tabsMockup02'
  | 'tabsMockup03'
  | 'tabsMockup04'
  | 'tabsMockup05'
  | 'tabsMockup06'
  | 'tabsMockup07'
  | 'tabsMockup08'
  | 'tabsMockup09'
  | 'tabsMockup10'
  | 'tabsMockup11'
  | 'tabsMockup12'
  | 'integrationIcons01'
  | 'integrationIcons02'
  | 'integrationIcons03'
  | 'integrationIcons04'
  | 'simpleIconsBrand01'
  | 'simpleIconsBrand02'
  | 'simpleIconsBrand03'
  | 'simpleIconsBrand04'

export type FeatureFamily =
  | 'alternating'
  | 'simpleIcons'
  | 'iconsAndImage'
  | 'iconCards'
  | 'centerMockup'
  | 'iconsAndMockup'
  | 'largeScreenMockup'
  | 'tabsMockup'
  | 'integrationIcons'
  | 'simpleIconsBrand'

export type FeatureTone = 'default' | 'brand'

export type FeatureImageSide = 'left' | 'right' | 'top' | 'none'

export type FeatureMockupSide = 'left' | 'right' | 'center' | 'below' | 'none'

export interface FeatureItem {
  id: string
  title: string
  body: string
}

export interface FeatureDesignInfo {
  design: FeatureDesign
  family: FeatureFamily
  number: number
  tone: FeatureTone
}

export interface FeatureArrangement {
  columns: number
  family: FeatureFamily
  hasButton: boolean
  hasIntegrations: boolean
  hasTabs: boolean
  imageSide: FeatureImageSide
  isReversed: boolean
  mockupSide: FeatureMockupSide
  number: number
  panelRows: number
  tone: FeatureTone
}

export interface MarketingFeaturesSectionProps {
  design: FeatureDesign
  eyebrow: string
  title: string
  supporting: string
  items: readonly FeatureItem[]
  primaryLabel: string
  secondaryLabel: string | null
  mockupLabel: string
  imageLabel: string
  integrationLabel: string
  integrations: readonly string[] | null
  tabs: readonly string[] | null
  entrance?: EntrancePreset
  onPrimaryPress?: () => void
  onSecondaryPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface GlyphProps {
  index: number
  tone: FeatureTone
}

interface IntroProps {
  arrangement: FeatureArrangement
  eyebrow: string
  supporting: string
  title: string
}

interface ItemLineProps {
  item: FeatureItem
  index: number
  isCard: boolean
  isReversed: boolean
  tone: FeatureTone
}

interface GridProps {
  items: readonly FeatureItem[]
  arrangement: FeatureArrangement
  isCard: boolean
  tone: FeatureTone
}

interface ImagePanelProps {
  label: string
  tone: FeatureTone
}

interface MockupProps {
  isWide: boolean
  label: string
  rows: number
  tone: FeatureTone
}

interface TabsProps {
  labels: readonly string[]
  label: string
  rows: number
  tone: FeatureTone
}

interface IntegrationsProps {
  hubLabel: string
  labels: readonly string[]
  columns: number
  tone: FeatureTone
}

interface ActionsProps {
  arrangement: FeatureArrangement
  primaryLabel: string
  secondaryLabel: string | null
  tone: FeatureTone
  onPrimaryPress: (() => void) | undefined
  onSecondaryPress: (() => void) | undefined
}

function FeatureGlyph({ index, tone }: GlyphProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const plateLook = pickGlyphPlate(tone, looks)

  return (
    <View style={plateLook}>
      <Svg height={GLYPH_SIDE} viewBox={GLYPH_VIEW_BOX} width={GLYPH_SIDE}>
        <Path
          d={readGlyphPath(index)}
          fill={FILL_NONE}
          stroke={theme.foreground}
          strokeWidth={GLYPH_STROKE}
        />
      </Svg>
    </View>
  )
}

function FeatureIntro({ arrangement, eyebrow, supporting, title }: IntroProps) {
  const looks = useLooks(describeLooks)
  const alignment = pickIntroLooks(arrangement.family, looks)
  const eyebrowLook = pickEyebrowLook(arrangement.tone, looks)
  const titleLook = pickSectionTitleLook(arrangement.tone, looks)
  const supportLook = pickSupportLook(arrangement.tone, looks)

  return (
    <View style={[looks.intro, alignment.view]}>
      <Text style={[looks.eyebrow, eyebrowLook, alignment.text]}>
        {eyebrow}
      </Text>
      <Text style={[looks.sectionTitle, titleLook, alignment.text]}>
        {title}
      </Text>
      <Text style={[looks.supporting, supportLook, alignment.text]}>
        {supporting}
      </Text>
    </View>
  )
}

function FeatureItemLine({
  item,
  index,
  isCard,
  isReversed,
  tone,
}: ItemLineProps) {
  const looks = useLooks(describeLooks)
  const plateLook = pickItemPlate(isCard, tone, looks)
  const directionLook = isReversed ? looks.itemReversed : looks.itemNormal
  const titleLook = pickItemTitleLook(tone, looks)
  const bodyLook = pickItemBodyLook(tone, looks)

  return (
    <View style={[plateLook, directionLook]}>
      <FeatureGlyph index={index} tone={tone} />

      <View style={looks.itemCopy}>
        <Text style={[looks.itemTitle, titleLook]}>{item.title}</Text>
        <Text style={[looks.itemBody, bodyLook]}>{item.body}</Text>
      </View>
    </View>
  )
}

function FeatureGrid({ items, arrangement, isCard, tone }: GridProps) {
  const looks = useLooks(describeLooks)
  const columnsLook = pickColumnsLook(arrangement.columns, looks)
  const lines = items.map(function showGridItem(item, index) {
    return (
      <View key={item.id} style={[looks.gridCell, columnsLook]}>
        <FeatureItemLine
          index={index}
          isCard={isCard}
          isReversed={false}
          item={item}
          tone={tone}
        />
      </View>
    )
  })

  return <View style={looks.grid}>{lines}</View>
}

function FeatureImagePanel({ label, tone }: ImagePanelProps) {
  const looks = useLooks(describeLooks)
  const labelLook = pickImageLabelLook(tone, looks)

  return (
    <View style={looks.imagePanel}>
      <View style={looks.imageBlock} />
      <View style={looks.imageAccent} />
      <Text style={[looks.imageLabel, labelLook]}>{label}</Text>
    </View>
  )
}

function FeatureMockup({ isWide, label, rows, tone }: MockupProps) {
  const looks = useLooks(describeLooks)
  const frameLook = pickMockupFrame(tone, looks)
  const labelLook = pickMockupLabelLook(tone, looks)
  const rowData = MOCKUP_ROWS.slice(0, rows)
  const rowViews = rowData.map(function showRow(row) {
    return (
      <View
        key={row.id}
        style={[looks.mockupRow, row.isAccent && looks.mockupRowAccent]}
      />
    )
  })

  return (
    <View style={[looks.mockup, isWide && looks.mockupWide, frameLook]}>
      <View style={looks.mockupTop}>
        <View style={looks.mockupDot} />
        <View style={looks.mockupDot} />
        <View style={looks.mockupDot} />
      </View>

      <View style={looks.mockupBody}>
        <View style={looks.mockupRail}>
          <View style={looks.railLine} />
          <View style={looks.railLine} />
          <View style={looks.railLine} />
        </View>

        <View style={looks.mockupPane}>
          <Text style={[looks.mockupLabel, labelLook]}>{label}</Text>
          {rowViews}
        </View>
      </View>
    </View>
  )
}

function FeatureTabs({ labels, label, rows, tone }: TabsProps) {
  const looks = useLooks(describeLooks)
  const [selectedIndex, setSelectedIndex] = useState(0)

  function selectTab(index: number) {
    setSelectedIndex(index)
  }

  const tabViews = labels.map(function showTab(tabLabel, index) {
    const isSelected = index == selectedIndex
    const tabLook = pickTabLook(tone, isSelected, looks)
    const labelLook = pickTabLabelLook(tone, isSelected, looks)

    return (
      <Pressable
        key={tabLabel}
        onPress={createTabPress(selectTab, index)}
        style={[looks.tab, tabLook]}
      >
        <Text style={[looks.tabLabel, labelLook]}>{tabLabel}</Text>
      </Pressable>
    )
  })

  return (
    <View style={looks.tabBlock}>
      <View style={looks.tabStrip}>{tabViews}</View>
      <FeatureMockup isWide={false} label={label} rows={rows} tone={tone} />
    </View>
  )
}

function FeatureIntegrations({
  hubLabel,
  labels,
  columns,
  tone,
}: IntegrationsProps) {
  const looks = useLooks(describeLooks)
  const columnsLook = pickColumnsLook(columns, looks)
  const hubLook = pickIntegrationHubLook(tone, looks)
  const hubLabelLook = pickHubLabelLook(tone, looks)
  const nodeLook = pickIntegrationNodeLook(tone, looks)
  const titleLook = pickItemTitleLook(tone, looks)
  const nodes = labels.map(function showIntegration(label, index) {
    return (
      <View
        key={label}
        style={[looks.integrationNode, nodeLook, looks.gridCell, columnsLook]}
      >
        <FeatureGlyph index={index} tone={tone} />
        <Text style={[looks.integrationLabel, titleLook]}>{label}</Text>
      </View>
    )
  })

  return (
    <View style={looks.integrationBlock}>
      <View style={[looks.integrationHub, hubLook]}>
        <Text style={[looks.integrationHubLabel, hubLabelLook]}>
          {hubLabel}
        </Text>
      </View>

      <View style={looks.integrationLine} />

      <View style={looks.grid}>{nodes}</View>
    </View>
  )
}

function FeatureActions({
  arrangement,
  primaryLabel,
  secondaryLabel,
  tone,
  onPrimaryPress,
  onSecondaryPress,
}: ActionsProps) {
  const looks = useLooks(describeLooks)

  function handlePrimaryPress() {
    onPrimaryPress?.()
  }

  function handleSecondaryPress() {
    onSecondaryPress?.()
  }

  const hasSecondary = secondaryLabel != null
  const hasAnyAction = arrangement.hasButton || hasSecondary

  if (hasAnyAction == false) {
    return null
  }

  const primaryVariant = tone == 'brand' ? 'secondary' : 'primary'
  const secondaryVariant = tone == 'brand' ? 'outline' : 'secondary'
  const secondaryButton =
    secondaryLabel == null ? null : (
      <Button
        key="secondary"
        label={secondaryLabel}
        onPress={handleSecondaryPress}
        size="small"
        variant={secondaryVariant}
      />
    )

  return (
    <View style={looks.actions}>
      {secondaryButton}
      <Button
        key="primary"
        label={primaryLabel}
        onPress={handlePrimaryPress}
        size="small"
        variant={primaryVariant}
      />
    </View>
  )
}

export function MarketingFeaturesSection(props: MarketingFeaturesSectionProps) {
  const looks = useLooks(describeLooks)
  const arrangement = readFeatureArrangement(props.design)
  const body = showSectionBody(props, arrangement, looks)
  const rootLook = pickRootLook(arrangement.tone, looks)

  return (
    <Entrance
      preset={props.entrance ?? 'rise'}
      style={[looks.root, rootLook, props.style]}
    >
      {body}
    </Entrance>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    root: {
      width: '100%',
      gap: theme.dialogGap,
      padding: theme.dialogPadding,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.card,
    },
    brandRoot: {
      borderColor: theme.primary,
      backgroundColor: theme.primary,
    },
    body: {
      width: '100%',
      gap: theme.dialogGap,
    },
    intro: {
      width: '100%',
      gap: theme.captionGap,
    },
    introCentered: {
      alignItems: 'center',
    },
    introStart: {
      alignItems: 'flex-start',
    },
    textCentered: {
      textAlign: 'center',
    },
    textStart: {
      textAlign: 'left',
    },
    eyebrow: {
      fontSize: theme.labelSize,
      fontWeight: '600',
      letterSpacing: 0.6,
    },
    eyebrowDefault: {
      color: theme.mutedForeground,
    },
    eyebrowBrand: {
      color: theme.primaryForeground,
    },
    sectionTitle: {
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
      letterSpacing: -0.4,
    },
    sectionTitleDefault: {
      color: theme.foreground,
    },
    sectionTitleBrand: {
      color: theme.primaryForeground,
    },
    supporting: {
      fontSize: theme.bodySize,
      lineHeight: 24,
    },
    supportingDefault: {
      color: theme.mutedForeground,
    },
    supportingBrand: {
      color: theme.primaryForeground,
    },
    stack: {
      width: '100%',
      gap: theme.actionGap,
    },
    grid: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
    gridCell: {
      flexGrow: 1,
    },
    gridTwo: {
      flexBasis: '40%',
      minWidth: 220,
    },
    gridThree: {
      flexBasis: '30%',
      minWidth: 170,
    },
    gridFour: {
      flexBasis: '22%',
      minWidth: 140,
    },
    itemLine: {
      flexGrow: 1,
      flexShrink: 1,
      gap: theme.captionGap,
      padding: theme.buttonPaddingSmall,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    itemLineBrand: {
      borderWidth: 1,
      borderColor: theme.primaryForeground,
      backgroundColor: theme.primary,
    },
    card: {
      flexGrow: 1,
      flexShrink: 1,
      gap: theme.captionGap,
      padding: theme.buttonPaddingHorizontal,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.card,
    },
    cardBrand: {
      borderColor: theme.primaryForeground,
      backgroundColor: theme.primary,
    },
    itemNormal: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    itemReversed: {
      flexDirection: 'row-reverse',
      alignItems: 'flex-start',
    },
    itemCopy: {
      flexGrow: 1,
      flexShrink: 1,
      gap: 2,
    },
    itemTitle: {
      fontSize: theme.bodySize,
      fontWeight: '600',
    },
    itemTitleDefault: {
      color: theme.foreground,
    },
    itemTitleBrand: {
      color: theme.primaryForeground,
    },
    itemBody: {
      fontSize: theme.labelSize,
      lineHeight: 20,
    },
    itemBodyDefault: {
      color: theme.mutedForeground,
    },
    itemBodyBrand: {
      color: theme.primaryForeground,
    },
    glyphPlate: {
      width: 28,
      height: 28,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    glyphPlateBrand: {
      backgroundColor: theme.background,
    },
    imageWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.dialogGap,
    },
    imageWrapReversed: {
      flexDirection: 'row-reverse',
    },
    imageWrapTop: {
      flexDirection: 'column',
    },
    grow: {
      flexGrow: 1,
      flexShrink: 1,
    },
    imagePanel: {
      width: 160,
      height: 140,
      justifyContent: 'flex-end',
      gap: theme.actionGap,
      padding: theme.buttonPaddingSmall,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
      overflow: 'hidden',
    },
    imageBlock: {
      width: 72,
      height: 72,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.border,
    },
    imageAccent: {
      width: 40,
      height: 12,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.mutedForeground,
    },
    imageLabel: {
      fontSize: theme.labelSize,
    },
    imageLabelDefault: {
      color: theme.mutedForeground,
    },
    imageLabelBrand: {
      color: theme.foreground,
    },
    mockup: {
      width: 260,
      gap: theme.actionGap,
      padding: theme.buttonPaddingSmall,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.card,
    },
    mockupWide: {
      width: '100%',
      maxWidth: 420,
    },
    mockupBrand: {
      borderColor: theme.primaryForeground,
      backgroundColor: theme.primary,
    },
    mockupTop: {
      flexDirection: 'row',
      gap: 4,
    },
    mockupDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.mutedForeground,
    },
    mockupBody: {
      flexDirection: 'row',
      gap: theme.actionGap,
    },
    mockupRail: {
      width: 24,
      gap: 6,
    },
    railLine: {
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.border,
    },
    mockupPane: {
      flexGrow: 1,
      flexShrink: 1,
      gap: 6,
    },
    mockupLabel: {
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    mockupLabelDefault: {
      color: theme.foreground,
    },
    mockupLabelBrand: {
      color: theme.primaryForeground,
    },
    mockupRow: {
      height: 10,
      borderRadius: 5,
      backgroundColor: theme.border,
    },
    mockupRowAccent: {
      backgroundColor: theme.mutedForeground,
    },
    mockupWrap: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.dialogGap,
    },
    mockupWrapReversed: {
      flexDirection: 'row-reverse',
    },
    mockupWrapColumn: {
      flexDirection: 'column',
      alignItems: 'center',
    },
    mockupCentered: {
      alignSelf: 'center',
    },
    tabBlock: {
      width: '100%',
      gap: theme.actionGap,
    },
    tabStrip: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
    tab: {
      paddingHorizontal: theme.buttonPaddingSmall,
      paddingVertical: theme.captionGap,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    tabSelected: {
      backgroundColor: theme.primary,
    },
    tabSelectedBrand: {
      backgroundColor: theme.background,
    },
    tabLabel: {
      fontSize: theme.labelSize,
      color: theme.mutedForeground,
    },
    tabLabelSelected: {
      color: theme.primaryForeground,
      fontWeight: '600',
    },
    tabLabelSelectedBrand: {
      color: theme.foreground,
    },
    integrationBlock: {
      width: '100%',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    integrationHub: {
      minWidth: 160,
      paddingHorizontal: theme.buttonPaddingHorizontal,
      paddingVertical: theme.buttonPaddingSmall,
      alignItems: 'center',
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.secondary,
    },
    integrationHubBrand: {
      backgroundColor: theme.background,
    },
    integrationHubLabel: {
      fontSize: theme.bodySize,
      fontWeight: '600',
    },
    integrationHubLabelDefault: {
      color: theme.foreground,
    },
    integrationHubLabelBrand: {
      color: theme.foreground,
    },
    integrationLine: {
      width: 1,
      height: theme.dialogGap,
      backgroundColor: theme.border,
    },
    integrationNode: {
      flexGrow: 1,
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
      padding: theme.buttonPaddingSmall,
      borderRadius: theme.radiusMedium,
      borderWidth: 1,
      borderColor: theme.border,
    },
    integrationNodeBrand: {
      borderColor: theme.primaryForeground,
      backgroundColor: theme.primary,
    },
    integrationLabel: {
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    actions: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function showSectionBody(
  props: MarketingFeaturesSectionProps,
  arrangement: FeatureArrangement,
  looks: Looks,
) {
  const tone = arrangement.tone
  const intro = (
    <FeatureIntro
      arrangement={arrangement}
      eyebrow={props.eyebrow}
      supporting={props.supporting}
      title={props.title}
    />
  )
  const actions = (
    <FeatureActions
      arrangement={arrangement}
      onPrimaryPress={props.onPrimaryPress}
      onSecondaryPress={props.onSecondaryPress}
      primaryLabel={props.primaryLabel}
      secondaryLabel={props.secondaryLabel}
      tone={tone}
    />
  )
  const grid = (
    <FeatureGrid
      arrangement={arrangement}
      isCard={arrangement.family == 'iconCards'}
      items={props.items}
      tone={tone}
    />
  )
  const mockup = (
    <FeatureMockup
      isWide={arrangement.family == 'largeScreenMockup'}
      label={props.mockupLabel}
      rows={arrangement.panelRows}
      tone={tone}
    />
  )

  switch (arrangement.family) {
    case 'alternating': {
      const isWide = arrangement.columns > 1
      const rows = props.items.map(function showAlternatingItem(item, index) {
        const isOtherSide = index % 2 == 1
        const isReversed = arrangement.isReversed ? !isOtherSide : isOtherSide

        return (
          <FeatureItemLine
            index={index}
            isCard={false}
            isReversed={isReversed}
            item={item}
            key={item.id}
            tone={tone}
          />
        )
      })
      const shownRows = isWide ? grid : <View style={looks.stack}>{rows}</View>

      return (
        <View style={looks.body}>
          {intro}
          {shownRows}
          {actions}
        </View>
      )
    }

    case 'simpleIcons':
    case 'simpleIconsBrand':
      return (
        <View style={looks.body}>
          {intro}
          {grid}
          {actions}
        </View>
      )

    case 'iconsAndImage': {
      const imageWrap = pickImageWrap(arrangement.imageSide, looks)

      return (
        <View style={looks.body}>
          {intro}
          <View style={[looks.imageWrap, imageWrap]}>
            <FeatureImagePanel label={props.imageLabel} tone={tone} />
            <View style={looks.grow}>{grid}</View>
          </View>
          {actions}
        </View>
      )
    }

    case 'iconCards':
      return (
        <View style={looks.body}>
          {intro}
          {grid}
          {actions}
        </View>
      )

    case 'centerMockup':
      return (
        <View style={looks.body}>
          {intro}
          <View style={looks.mockupCentered}>{mockup}</View>
          {grid}
          {actions}
        </View>
      )

    case 'iconsAndMockup':
    case 'largeScreenMockup': {
      const mockupWrap = pickMockupWrap(arrangement.mockupSide, looks)

      return (
        <View style={looks.body}>
          {intro}
          <View style={[looks.mockupWrap, mockupWrap]}>
            <View style={looks.grow}>{grid}</View>
            {mockup}
          </View>
          {actions}
        </View>
      )
    }

    case 'tabsMockup': {
      const hasTabs = arrangement.hasTabs && props.tabs != null
      const shownTabs = hasTabs ? (
        <FeatureTabs
          label={props.mockupLabel}
          labels={props.tabs ?? []}
          rows={arrangement.panelRows}
          tone={tone}
        />
      ) : (
        mockup
      )

      return (
        <View style={looks.body}>
          {intro}
          {shownTabs}
          {grid}
          {actions}
        </View>
      )
    }

    case 'integrationIcons': {
      const labels = props.integrations ?? []

      return (
        <View style={looks.body}>
          {intro}
          <FeatureIntegrations
            columns={arrangement.columns}
            hubLabel={props.integrationLabel}
            labels={labels}
            tone={tone}
          />
          {actions}
        </View>
      )
    }
  }
}

function pickRootLook(tone: FeatureTone, looks: Looks) {
  if (tone == 'brand') {
    return looks.brandRoot
  }

  return null
}

function pickGlyphPlate(tone: FeatureTone, looks: Looks) {
  if (tone == 'brand') {
    return [looks.glyphPlate, looks.glyphPlateBrand]
  }

  return looks.glyphPlate
}

function pickItemPlate(isCard: boolean, tone: FeatureTone, looks: Looks) {
  if (tone == 'brand') {
    if (isCard) {
      return [looks.card, looks.cardBrand]
    }

    return [looks.itemLine, looks.itemLineBrand]
  }

  if (isCard) {
    return looks.card
  }

  return looks.itemLine
}

function pickIntroLooks(family: FeatureFamily, looks: Looks) {
  const isCentered =
    family == 'centerMockup' ||
    family == 'tabsMockup' ||
    family == 'simpleIconsBrand'

  if (isCentered) {
    return { text: looks.textCentered, view: looks.introCentered }
  }

  return { text: looks.textStart, view: looks.introStart }
}

function pickEyebrowLook(tone: FeatureTone, looks: Looks) {
  if (tone == 'brand') {
    return looks.eyebrowBrand
  }

  return looks.eyebrowDefault
}

function pickSectionTitleLook(tone: FeatureTone, looks: Looks) {
  if (tone == 'brand') {
    return looks.sectionTitleBrand
  }

  return looks.sectionTitleDefault
}

function pickSupportLook(tone: FeatureTone, looks: Looks) {
  if (tone == 'brand') {
    return looks.supportingBrand
  }

  return looks.supportingDefault
}

function pickItemTitleLook(tone: FeatureTone, looks: Looks) {
  if (tone == 'brand') {
    return looks.itemTitleBrand
  }

  return looks.itemTitleDefault
}

function pickItemBodyLook(tone: FeatureTone, looks: Looks) {
  if (tone == 'brand') {
    return looks.itemBodyBrand
  }

  return looks.itemBodyDefault
}

function pickImageLabelLook(tone: FeatureTone, looks: Looks) {
  if (tone == 'brand') {
    return looks.imageLabelBrand
  }

  return looks.imageLabelDefault
}

function pickMockupFrame(tone: FeatureTone, looks: Looks) {
  if (tone == 'brand') {
    return looks.mockupBrand
  }

  return null
}

function pickMockupLabelLook(tone: FeatureTone, looks: Looks) {
  if (tone == 'brand') {
    return looks.mockupLabelBrand
  }

  return looks.mockupLabelDefault
}

function pickTabLook(tone: FeatureTone, isSelected: boolean, looks: Looks) {
  if (isSelected == false) {
    return null
  }

  if (tone == 'brand') {
    return looks.tabSelectedBrand
  }

  return looks.tabSelected
}

function pickTabLabelLook(
  tone: FeatureTone,
  isSelected: boolean,
  looks: Looks,
) {
  if (isSelected == false) {
    return looks.tabLabel
  }

  if (tone == 'brand') {
    return [looks.tabLabel, looks.tabLabelSelectedBrand]
  }

  return [looks.tabLabel, looks.tabLabelSelected]
}

function pickIntegrationHubLook(tone: FeatureTone, looks: Looks) {
  if (tone == 'brand') {
    return looks.integrationHubBrand
  }

  return null
}

function pickHubLabelLook(tone: FeatureTone, looks: Looks) {
  if (tone == 'brand') {
    return looks.integrationHubLabelBrand
  }

  return looks.integrationHubLabelDefault
}

function pickIntegrationNodeLook(tone: FeatureTone, looks: Looks) {
  if (tone == 'brand') {
    return looks.integrationNodeBrand
  }

  return null
}

function pickColumnsLook(columns: number, looks: Looks): StyleProp<ViewStyle> {
  if (columns == 2) {
    return looks.gridTwo
  }

  if (columns == 3) {
    return looks.gridThree
  }

  return looks.gridFour
}

function pickImageWrap(
  side: FeatureImageSide,
  looks: Looks,
): StyleProp<ViewStyle> {
  if (side == 'right') {
    return looks.imageWrapReversed
  }

  if (side == 'top') {
    return looks.imageWrapTop
  }

  return null
}

function pickMockupWrap(
  side: FeatureMockupSide,
  looks: Looks,
): StyleProp<ViewStyle> {
  if (side == 'left') {
    return looks.mockupWrapReversed
  }

  if (side == 'center' || side == 'below') {
    return looks.mockupWrapColumn
  }

  return null
}

function createTabPress(onSelect: (index: number) => void, index: number) {
  function handleTabPress() {
    onSelect(index)
  }

  return handleTabPress
}

function readGlyphPath(index: number): string {
  const pathIndex = index % GLYPH_PATHS.length
  const path = GLYPH_PATHS[pathIndex]

  if (path == null) {
    throw new Error('A features glyph is missing')
  }

  return path
}

export function readFeatureDesign(design: FeatureDesign): FeatureDesignInfo {
  const isKnown = FEATURE_DESIGNS.includes(design)

  if (isKnown == false) {
    throw new Error(`Unknown features design: ${design}`)
  }

  const family = readFeatureFamily(design)
  const number = readFeatureNumber(design)
  const tone = family == 'simpleIconsBrand' ? 'brand' : 'default'

  return { design, family, number, tone }
}

function readFeatureFamily(design: FeatureDesign): FeatureFamily {
  const prefix = design.replace(DESIGN_SUFFIX, '')
  const family = FEATURE_FAMILIES.find(function matchesPrefix(candidate) {
    return FAMILY_PREFIXES[candidate] == prefix
  })

  if (family == null) {
    throw new Error(`Unknown features family: ${design}`)
  }

  return family
}

function readFeatureNumber(design: FeatureDesign): number {
  const suffix = design.slice(-DESIGN_NUMBER_WIDTH)
  const number = Number(suffix)

  if (Number.isInteger(number) == false || number < 1) {
    throw new Error(`Unknown features number: ${design}`)
  }

  return number
}

export function readFeatureArrangement(
  design: FeatureDesign,
): FeatureArrangement {
  const info = readFeatureDesign(design)
  const isEven = info.number % 2 == 0

  switch (info.family) {
    case 'alternating':
      return {
        columns: info.number > 2 ? 2 : 1,
        family: info.family,
        hasButton: info.number == 1 || info.number == 3,
        hasIntegrations: false,
        hasTabs: false,
        imageSide: 'none',
        isReversed: isEven,
        mockupSide: 'none',
        number: info.number,
        panelRows: 2,
        tone: info.tone,
      }

    case 'simpleIcons':
    case 'simpleIconsBrand':
      return {
        columns: readCycledColumns(info.number),
        family: info.family,
        hasButton: info.number == 1 || info.number == 3,
        hasIntegrations: false,
        hasTabs: false,
        imageSide: 'none',
        isReversed: false,
        mockupSide: 'none',
        number: info.number,
        panelRows: 2,
        tone: info.tone,
      }

    case 'iconsAndImage':
      return {
        columns: 2,
        family: info.family,
        hasButton: info.number == 1 || info.number == 3,
        hasIntegrations: false,
        hasTabs: false,
        imageSide: info.number <= 2 ? 'left' : 'right',
        isReversed: isEven,
        mockupSide: 'none',
        number: info.number,
        panelRows: 2,
        tone: info.tone,
      }

    case 'iconCards':
      return {
        columns: info.number == 1 ? 2 : 3,
        family: info.family,
        hasButton: true,
        hasIntegrations: false,
        hasTabs: false,
        imageSide: 'none',
        isReversed: false,
        mockupSide: 'none',
        number: info.number,
        panelRows: 2,
        tone: info.tone,
      }

    case 'centerMockup':
      return {
        columns: info.number == 1 ? 2 : 4,
        family: info.family,
        hasButton: info.number == 2,
        hasIntegrations: false,
        hasTabs: false,
        imageSide: 'none',
        isReversed: false,
        mockupSide: 'center',
        number: info.number,
        panelRows: 2 + info.number,
        tone: info.tone,
      }

    case 'iconsAndMockup':
      return {
        columns: readCycledColumns(info.number),
        family: info.family,
        hasButton: info.number <= 4,
        hasIntegrations: false,
        hasTabs: false,
        imageSide: 'none',
        isReversed: false,
        mockupSide: isEven ? 'left' : 'right',
        number: info.number,
        panelRows: 2 + (info.number % 3),
        tone: info.tone,
      }

    case 'largeScreenMockup':
      return {
        columns: info.number == 1 ? 2 : 4,
        family: info.family,
        hasButton: true,
        hasIntegrations: false,
        hasTabs: false,
        imageSide: 'none',
        isReversed: false,
        mockupSide: 'below',
        number: info.number,
        panelRows: 3 + info.number,
        tone: info.tone,
      }

    case 'tabsMockup':
      return {
        columns: 3,
        family: info.family,
        hasButton: info.number % 3 == 0,
        hasIntegrations: false,
        hasTabs: true,
        imageSide: 'none',
        isReversed: false,
        mockupSide: 'center',
        number: info.number,
        panelRows: 2 + (info.number % 4),
        tone: info.tone,
      }

    case 'integrationIcons':
      return {
        columns: readCycledColumns(info.number),
        family: info.family,
        hasButton: info.number <= 2,
        hasIntegrations: true,
        hasTabs: false,
        imageSide: 'none',
        isReversed: false,
        mockupSide: 'none',
        number: info.number,
        panelRows: 2,
        tone: info.tone,
      }
  }
}

function readCycledColumns(number: number): number {
  const cycle = [2, 3, 4]
  const position = (number - 1) % cycle.length
  const columns = cycle[position]

  if (columns == null) {
    throw new Error('A features column count is missing')
  }

  return columns
}

export const FEATURE_DESIGNS = [
  'alternating01',
  'alternating02',
  'alternating03',
  'alternating04',
  'simpleIcons01',
  'simpleIcons02',
  'simpleIcons03',
  'simpleIcons04',
  'iconsAndImage01',
  'iconsAndImage02',
  'iconsAndImage03',
  'iconsAndImage04',
  'iconCards01',
  'iconCards02',
  'centerMockup01',
  'centerMockup02',
  'iconsAndMockup01',
  'iconsAndMockup02',
  'iconsAndMockup03',
  'iconsAndMockup04',
  'iconsAndMockup05',
  'iconsAndMockup06',
  'iconsAndMockup07',
  'iconsAndMockup08',
  'largeScreenMockup01',
  'largeScreenMockup02',
  'tabsMockup01',
  'tabsMockup02',
  'tabsMockup03',
  'tabsMockup04',
  'tabsMockup05',
  'tabsMockup06',
  'tabsMockup07',
  'tabsMockup08',
  'tabsMockup09',
  'tabsMockup10',
  'tabsMockup11',
  'tabsMockup12',
  'integrationIcons01',
  'integrationIcons02',
  'integrationIcons03',
  'integrationIcons04',
  'simpleIconsBrand01',
  'simpleIconsBrand02',
  'simpleIconsBrand03',
  'simpleIconsBrand04',
] as const satisfies readonly FeatureDesign[]

const FEATURE_FAMILIES: readonly FeatureFamily[] = [
  'alternating',
  'simpleIcons',
  'iconsAndImage',
  'iconCards',
  'centerMockup',
  'iconsAndMockup',
  'largeScreenMockup',
  'tabsMockup',
  'integrationIcons',
  'simpleIconsBrand',
]

const FAMILY_PREFIXES: Record<FeatureFamily, string> = {
  alternating: 'alternating',
  simpleIcons: 'simpleIcons',
  iconsAndImage: 'iconsAndImage',
  iconCards: 'iconCards',
  centerMockup: 'centerMockup',
  iconsAndMockup: 'iconsAndMockup',
  largeScreenMockup: 'largeScreenMockup',
  tabsMockup: 'tabsMockup',
  integrationIcons: 'integrationIcons',
  simpleIconsBrand: 'simpleIconsBrand',
}

const GLYPH_PATHS = [
  'M12 3v18M3 12h18',
  'M4 12h6l2-6 2 12 2-6h4',
  'M5 5h14v14H5zM9 9h6v6H9z',
  'M12 3 21 12 12 21 3 12z',
] as const

const MOCKUP_ROWS = [
  { id: 'top', isAccent: true },
  { id: 'body', isAccent: false },
  { id: 'detail', isAccent: false },
  { id: 'support', isAccent: false },
  { id: 'footer', isAccent: false },
] as const

const FILL_NONE = 'none'
const DESIGN_SUFFIX = /(\d+)$/
const DESIGN_NUMBER_WIDTH = 2
const GLYPH_SIDE = 20
const GLYPH_STROKE = 1.8
const GLYPH_VIEW_BOX = '0 0 24 24'

prepareLooks(describeLooks)
