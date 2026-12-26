import type { ReactElement } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Badge, type BadgeVariant } from './badge'
import { Button, type ButtonVariant } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

export type MarketingCareersVariant =
  | 'simple01'
  | 'simple02'
  | 'simple03'
  | 'simple04'
  | 'card01'
  | 'card02'
  | 'card03'
  | 'card04'
  | 'simpleBrand01'
  | 'simpleBrand02'
  | 'simpleBrand03'
  | 'simpleBrand04'

export interface CareersOpening {
  id: string
  title: string
  department: string
  location: string
  commitment: string
  onPress?: () => void
}

export interface CareersOpeningGroup {
  department: string
  openings: readonly CareersOpening[]
}

export interface MarketingCareersProps {
  eyebrow: string
  title: string
  supporting: string
  openings: readonly CareersOpening[]
  primaryLabel: string
  secondaryLabel: string
  viewLabel: string
  featureLabel: string
  variant: MarketingCareersVariant
  onPrimaryPress?: () => void
  onSecondaryPress?: () => void
  entrance?: EntrancePreset
  style?: StyleProp<ViewStyle>
}

interface CareersScene {
  groups: readonly CareersOpeningGroup[]
  openings: readonly CareersOpening[]
  palette: CareersPalette
  props: MarketingCareersProps
}

interface CareersPalette {
  actionVariant: ButtonVariant
  badgeVariant: BadgeVariant
  card: ViewStyle
  chip: ViewStyle
  chipLabel: TextStyle
  countPlate: ViewStyle
  countLabel: TextStyle
  featurePanel: ViewStyle
  featureText: TextStyle
  groupTitle: TextStyle
  meta: TextStyle
  role: TextStyle
  root: ViewStyle
  rowVariant: ButtonVariant
  secondaryVariant: ButtonVariant
  supporting: TextStyle
  title: TextStyle
}

interface OpeningRowParts {
  scene: CareersScene
  opening: CareersOpening
  compact: boolean
}

interface GroupBlockParts {
  scene: CareersScene
  group: CareersOpeningGroup
  asCards: boolean
}

function showAction(
  label: string,
  variant: ButtonVariant,
  onPress?: () => void,
): ReactElement {
  const isMissingPress = onPress == null

  if (isMissingPress) {
    return (
      <Button entrance="none" label={label} size="small" variant={variant} />
    )
  }

  return (
    <Button
      entrance="none"
      label={label}
      onPress={onPress}
      size="small"
      variant={variant}
    />
  )
}

function showIntro(
  scene: CareersScene,
  centered: boolean,
  looks: Looks,
): ReactElement {
  const placementLook = centered ? looks.introCentered : looks.introStart
  const textLook = centered ? looks.textCenter : looks.textStart

  return (
    <View style={[looks.intro, placementLook]}>
      <Badge entrance="none" variant={scene.palette.badgeVariant}>
        {scene.props.eyebrow}
      </Badge>

      <Text
        accessibilityRole="header"
        style={[looks.title, scene.palette.title, textLook]}
      >
        {scene.props.title}
      </Text>

      <Text style={[looks.supporting, scene.palette.supporting, textLook]}>
        {scene.props.supporting}
      </Text>
    </View>
  )
}

function showIntroActions(
  scene: CareersScene,
  centered: boolean,
  looks: Looks,
): ReactElement {
  const placementLook = centered ? looks.actionsCentered : looks.actionsStart

  return (
    <View style={[looks.actions, placementLook]}>
      {showAction(
        scene.props.primaryLabel,
        scene.palette.actionVariant,
        scene.props.onPrimaryPress,
      )}

      {showAction(
        scene.props.secondaryLabel,
        scene.palette.secondaryVariant,
        scene.props.onSecondaryPress,
      )}
    </View>
  )
}

function showOpeningRow(
  { scene, opening, compact }: OpeningRowParts,
  looks: Looks,
): ReactElement {
  const densityLook = compact ? looks.rowCompact : looks.rowFull

  return (
    <View key={opening.id} style={[looks.row, densityLook, scene.palette.card]}>
      <View style={looks.rowCopy}>
        <Text style={[looks.role, scene.palette.role]}>{opening.title}</Text>

        <View style={looks.metaRow}>
          <View style={[looks.chip, scene.palette.chip]}>
            <Text style={[looks.chipLabel, scene.palette.chipLabel]}>
              {opening.department}
            </Text>
          </View>

          <Text style={[looks.meta, scene.palette.meta]}>
            {opening.location}
          </Text>

          <Text style={[looks.meta, scene.palette.meta]}>
            {opening.commitment}
          </Text>
        </View>
      </View>

      {showAction(
        scene.props.viewLabel,
        scene.palette.rowVariant,
        opening.onPress,
      )}
    </View>
  )
}

function showRows(
  scene: CareersScene,
  compact: boolean,
  looks: Looks,
): ReactElement[] {
  function showOneRow(opening: CareersOpening) {
    return showOpeningRow({ scene, opening, compact }, looks)
  }

  return scene.openings.map(showOneRow)
}

function showOpeningCard(
  scene: CareersScene,
  opening: CareersOpening,
  looks: Looks,
): ReactElement {
  return (
    <View key={opening.id} style={[looks.card, scene.palette.card]}>
      <View style={[looks.chip, scene.palette.chip]}>
        <Text style={[looks.chipLabel, scene.palette.chipLabel]}>
          {opening.department}
        </Text>
      </View>

      <Text style={[looks.role, scene.palette.role]}>{opening.title}</Text>

      <Text style={[looks.meta, scene.palette.meta]}>{opening.location}</Text>

      <Text style={[looks.meta, scene.palette.meta]}>{opening.commitment}</Text>

      {showAction(
        scene.props.viewLabel,
        scene.palette.rowVariant,
        opening.onPress,
      )}
    </View>
  )
}

function showCards(scene: CareersScene, looks: Looks): ReactElement[] {
  function showOneCard(opening: CareersOpening) {
    return showOpeningCard(scene, opening, looks)
  }

  return scene.openings.map(showOneCard)
}

function showRestCards(scene: CareersScene, looks: Looks): ReactElement[] {
  function showRestCard(opening: CareersOpening) {
    return showOpeningCard(scene, opening, looks)
  }

  return scene.openings.slice(1).map(showRestCard)
}

function showGroupBlock(
  { scene, group, asCards }: GroupBlockParts,
  looks: Looks,
): ReactElement {
  const surfaceLook = asCards ? looks.groupCard : looks.groupFlat

  function showGroupOpening(opening: CareersOpening) {
    return showOpeningRow({ scene, opening, compact: asCards == false }, looks)
  }

  return (
    <View
      key={group.department}
      style={[looks.group, surfaceLook, scene.palette.card]}
    >
      <View style={looks.groupHeading}>
        <Text style={[looks.groupTitle, scene.palette.groupTitle]}>
          {group.department}
        </Text>

        <View style={[looks.countPlate, scene.palette.countPlate]}>
          <Text style={[looks.countLabel, scene.palette.countLabel]}>
            {group.openings.length}
          </Text>
        </View>
      </View>

      <View style={looks.rows}>{group.openings.map(showGroupOpening)}</View>
    </View>
  )
}

function showGroups(
  scene: CareersScene,
  asCards: boolean,
  looks: Looks,
): ReactElement[] {
  function showOneGroup(group: CareersOpeningGroup) {
    return showGroupBlock({ scene, group, asCards }, looks)
  }

  return scene.groups.map(showOneGroup)
}

function showFeature(
  scene: CareersScene,
  opening: CareersOpening,
  looks: Looks,
) {
  return (
    <View style={[looks.feature, scene.palette.featurePanel]}>
      <Text style={[looks.featureLabel, scene.palette.featureText]}>
        {scene.props.featureLabel}
      </Text>

      <Text style={[looks.featureTitle, scene.palette.featureText]}>
        {opening.title}
      </Text>

      <Text style={[looks.meta, scene.palette.featureText]}>
        {opening.department}
      </Text>

      <Text style={[looks.meta, scene.palette.featureText]}>
        {opening.location}
      </Text>

      <Text style={[looks.meta, scene.palette.featureText]}>
        {opening.commitment}
      </Text>

      {showAction(
        scene.props.viewLabel,
        scene.palette.secondaryVariant,
        opening.onPress,
      )}
    </View>
  )
}

function showImageCard(
  scene: CareersScene,
  opening: CareersOpening,
  looks: Looks,
): ReactElement {
  return (
    <View
      key={opening.id}
      style={[looks.imageCard, looks.card, scene.palette.card]}
    >
      <View style={[looks.imagePanel, scene.palette.featurePanel]}>
        <Text style={[looks.chipLabel, scene.palette.featureText]}>
          {scene.props.featureLabel}
        </Text>
      </View>

      <View style={looks.rowCopy}>
        <Text style={[looks.role, scene.palette.role]}>{opening.title}</Text>

        <Text style={[looks.meta, scene.palette.meta]}>
          {opening.department}
        </Text>

        <Text style={[looks.meta, scene.palette.meta]}>{opening.location}</Text>

        {showAction(
          scene.props.viewLabel,
          scene.palette.rowVariant,
          opening.onPress,
        )}
      </View>
    </View>
  )
}

function showImageCards(scene: CareersScene, looks: Looks): ReactElement[] {
  function showOneImageCard(opening: CareersOpening) {
    return showImageCard(scene, opening, looks)
  }

  return scene.openings.map(showOneImageCard)
}

function showSimpleList(scene: CareersScene, looks: Looks): ReactElement {
  return (
    <View style={looks.content}>
      {showIntro(scene, false, looks)}
      {showIntroActions(scene, false, looks)}

      <View style={looks.rows}>{showRows(scene, false, looks)}</View>
    </View>
  )
}

function showSimpleSplit(scene: CareersScene, looks: Looks): ReactElement {
  return (
    <View style={looks.content}>
      <View style={looks.split}>
        <View style={looks.splitAside}>
          {showIntro(scene, false, looks)}
          {showIntroActions(scene, false, looks)}
        </View>

        <View style={looks.splitList}>{showRows(scene, true, looks)}</View>
      </View>
    </View>
  )
}

function showSimpleGroups(scene: CareersScene, looks: Looks): ReactElement {
  return (
    <View style={looks.content}>
      {showIntro(scene, false, looks)}
      {showIntroActions(scene, false, looks)}
      <View style={looks.stack}>{showGroups(scene, false, looks)}</View>
    </View>
  )
}

function showSimpleFeatured(scene: CareersScene, looks: Looks): ReactElement {
  const firstOpening = pickFirstOpening(scene.openings)

  function showRestOpening(opening: CareersOpening) {
    return showOpeningRow({ scene, opening, compact: false }, looks)
  }

  return (
    <View style={looks.content}>
      {showIntro(scene, false, looks)}
      {showIntroActions(scene, false, looks)}
      {showFeature(scene, firstOpening, looks)}

      <View style={looks.rows}>
        {scene.openings.slice(1).map(showRestOpening)}
      </View>
    </View>
  )
}

function showCardGrid(scene: CareersScene, looks: Looks): ReactElement {
  return (
    <View style={looks.content}>
      {showIntro(scene, false, looks)}
      {showIntroActions(scene, false, looks)}

      <View style={looks.cards}>{showCards(scene, looks)}</View>
    </View>
  )
}

function showFeaturedCards(scene: CareersScene, looks: Looks): ReactElement {
  const firstOpening = pickFirstOpening(scene.openings)

  return (
    <View style={looks.content}>
      {showIntro(scene, false, looks)}
      {showIntroActions(scene, false, looks)}
      {showFeature(scene, firstOpening, looks)}

      <View style={looks.cards}>{showRestCards(scene, looks)}</View>
    </View>
  )
}

function showGroupCards(scene: CareersScene, looks: Looks): ReactElement {
  return (
    <View style={looks.content}>
      {showIntro(scene, false, looks)}
      {showIntroActions(scene, false, looks)}
      <View style={looks.stack}>{showGroups(scene, true, looks)}</View>
    </View>
  )
}

function showImageCardGrid(scene: CareersScene, looks: Looks): ReactElement {
  return (
    <View style={looks.content}>
      {showIntro(scene, false, looks)}
      {showIntroActions(scene, false, looks)}

      <View style={looks.cards}>{showImageCards(scene, looks)}</View>
    </View>
  )
}

function showBrandStack(scene: CareersScene, looks: Looks): ReactElement {
  return (
    <View style={looks.content}>
      {showIntro(scene, true, looks)}
      {showIntroActions(scene, true, looks)}

      <View style={looks.rows}>{showRows(scene, true, looks)}</View>
    </View>
  )
}

function showBrandSplit(scene: CareersScene, looks: Looks): ReactElement {
  return (
    <View style={looks.content}>
      <View style={looks.split}>
        <View style={looks.splitAside}>
          {showIntro(scene, false, looks)}
          {showIntroActions(scene, false, looks)}

          <View style={[looks.countPlate, scene.palette.countPlate]}>
            <Text style={[looks.countLabel, scene.palette.countLabel]}>
              {scene.openings.length}
            </Text>
          </View>
        </View>

        <View style={[looks.rule, scene.palette.chip]} />

        <View style={looks.splitList}>{showRows(scene, true, looks)}</View>
      </View>
    </View>
  )
}

function showBrandGroups(scene: CareersScene, looks: Looks): ReactElement {
  return (
    <View style={looks.content}>
      {showIntro(scene, true, looks)}
      {showIntroActions(scene, true, looks)}
      <View style={looks.stack}>{showGroups(scene, true, looks)}</View>
    </View>
  )
}

function showBrandFeature(scene: CareersScene, looks: Looks): ReactElement {
  const firstOpening = pickFirstOpening(scene.openings)

  function showRestOpening(opening: CareersOpening) {
    return showOpeningRow({ scene, opening, compact: true }, looks)
  }

  return (
    <View style={looks.content}>
      {showIntro(scene, true, looks)}
      {showIntroActions(scene, true, looks)}
      {showFeature(scene, firstOpening, looks)}

      <View style={looks.rows}>
        {scene.openings.slice(1).map(showRestOpening)}
      </View>
    </View>
  )
}

export function MarketingCareersSections(props: MarketingCareersProps) {
  const looks = useLooks(describeLooks)
  const palette = pickPalette(props.variant, looks)
  const groups = groupOpeningsByDepartment(props.openings)
  const entrance = props.entrance ?? 'rise'
  const scene: CareersScene = {
    groups,
    openings: props.openings,
    palette,
    props,
  }

  return (
    <Entrance
      preset={entrance}
      style={[looks.fill, looks.rootBase, palette.root, props.style]}
    >
      {showArrangement(scene, looks)}
    </Entrance>
  )
}

const CARD_GAP = 12
const DIVIDER_WIDTH = 1
const FEATURE_MIN_HEIGHT = 160
const IMAGE_PANEL_SIZE = 96
const SPLIT_ASIDE_WIDTH = 220
const SPLIT_LIST_WIDTH = 260

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    fill: {
      alignSelf: 'stretch',
      width: '100%',
    },
    rootBase: {
      width: '100%',
      gap: theme.dialogGap * 2,
      padding: theme.dialogPadding,
    },
    rootDefault: {
      backgroundColor: theme.background,
    },
    rootBrand: {
      backgroundColor: theme.primary,
    },
    content: {
      width: '100%',
      gap: theme.dialogGap * 2,
    },
    intro: {
      width: '100%',
      gap: theme.actionGap,
    },
    introCentered: {
      alignItems: 'center',
    },
    introStart: {
      alignItems: 'flex-start',
    },
    textCenter: {
      textAlign: 'center',
    },
    textStart: {
      textAlign: 'left',
    },
    title: {
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
      lineHeight: 38,
    },
    supporting: {
      fontSize: theme.bodySize,
      lineHeight: 24,
    },
    actions: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
    actionsCentered: {
      justifyContent: 'center',
    },
    actionsStart: {
      justifyContent: 'flex-start',
    },
    stack: {
      width: '100%',
      gap: theme.dialogGap,
    },
    rows: {
      width: '100%',
      gap: theme.actionGap,
    },
    row: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.actionGap,
      borderWidth: DIVIDER_WIDTH,
      borderRadius: theme.radiusMedium,
      padding: theme.dialogGap,
    },
    rowFull: {
      padding: theme.dialogGap,
    },
    rowCompact: {
      paddingVertical: theme.actionGap,
    },
    rowCopy: {
      flexGrow: 1,
      flexShrink: 1,
      gap: theme.captionGap,
    },
    role: {
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    metaRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    meta: {
      fontSize: theme.labelSize,
      lineHeight: 20,
    },
    chip: {
      alignSelf: 'flex-start',
      paddingHorizontal: theme.actionGap,
      paddingVertical: theme.switchInset,
      borderRadius: theme.controlHeightExtraSmall,
    },
    chipLabel: {
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    chipDefault: {
      backgroundColor: theme.secondary,
    },
    chipBrand: {
      backgroundColor: theme.primaryForeground,
    },
    chipLabelDefault: {
      color: theme.secondaryForeground,
    },
    chipLabelBrand: {
      color: theme.primary,
    },
    cards: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: CARD_GAP,
    },
    card: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: SPLIT_ASIDE_WIDTH,
      gap: theme.captionGap,
      padding: theme.dialogGap,
      borderWidth: DIVIDER_WIDTH,
      borderRadius: theme.radiusMedium,
    },
    cardDefault: {
      backgroundColor: theme.card,
      borderColor: theme.border,
    },
    cardBrand: {
      backgroundColor: theme.transparent,
      borderColor: theme.primaryForeground,
    },
    group: {
      width: '100%',
      gap: theme.actionGap,
      padding: theme.dialogGap,
      borderWidth: DIVIDER_WIDTH,
      borderRadius: theme.radiusMedium,
    },
    groupCard: {
      padding: theme.dialogGap,
    },
    groupFlat: {
      paddingHorizontal: 0,
      paddingVertical: theme.actionGap,
      borderWidth: 0,
      borderRadius: 0,
    },
    groupHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    groupTitle: {
      flexGrow: 1,
      flexShrink: 1,
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    countPlate: {
      minWidth: theme.controlHeightSmall,
      height: theme.controlHeightSmall,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.actionGap,
      borderRadius: theme.controlHeightExtraSmall,
    },
    countLabel: {
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    countPlateDefault: {
      backgroundColor: theme.secondary,
    },
    countPlateBrand: {
      backgroundColor: theme.primaryForeground,
    },
    countLabelDefault: {
      color: theme.secondaryForeground,
    },
    countLabelBrand: {
      color: theme.primary,
    },
    feature: {
      width: '100%',
      minHeight: FEATURE_MIN_HEIGHT,
      justifyContent: 'flex-end',
      gap: theme.captionGap,
      padding: theme.dialogPadding,
      borderRadius: theme.radiusMedium,
    },
    featureDefault: {
      backgroundColor: theme.secondary,
    },
    featureBrand: {
      backgroundColor: theme.primaryForeground,
    },
    featureTextDefault: {
      color: theme.secondaryForeground,
    },
    featureTextBrand: {
      color: theme.primary,
    },
    featureLabel: {
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    featureTitle: {
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
    },
    imageCard: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    imagePanel: {
      width: IMAGE_PANEL_SIZE,
      height: IMAGE_PANEL_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.actionGap,
      borderRadius: theme.radiusMedium,
    },
    split: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.dialogGap,
    },
    splitAside: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: SPLIT_ASIDE_WIDTH,
      gap: theme.dialogGap,
    },
    splitList: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: SPLIT_LIST_WIDTH,
      gap: theme.actionGap,
    },
    rule: {
      width: DIVIDER_WIDTH,
      alignSelf: 'stretch',
    },
    titleDefault: {
      color: theme.foreground,
    },
    titleBrand: {
      color: theme.primaryForeground,
    },
    supportingDefault: {
      color: theme.mutedForeground,
    },
    supportingBrand: {
      color: theme.primaryForeground,
    },
    roleDefault: {
      color: theme.foreground,
    },
    roleBrand: {
      color: theme.primaryForeground,
    },
    metaDefault: {
      color: theme.mutedForeground,
    },
    metaBrand: {
      color: theme.primaryForeground,
    },
    groupTitleDefault: {
      color: theme.foreground,
    },
    groupTitleBrand: {
      color: theme.primaryForeground,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function showArrangement(scene: CareersScene, looks: Looks): ReactElement {
  switch (scene.props.variant) {
    case 'simple01':
      return showSimpleList(scene, looks)

    case 'simple02':
      return showSimpleSplit(scene, looks)

    case 'simple03':
      return showSimpleGroups(scene, looks)

    case 'simple04':
      return showSimpleFeatured(scene, looks)

    case 'card01':
      return showCardGrid(scene, looks)

    case 'card02':
      return showFeaturedCards(scene, looks)

    case 'card03':
      return showGroupCards(scene, looks)

    case 'card04':
      return showImageCardGrid(scene, looks)

    case 'simpleBrand01':
      return showBrandStack(scene, looks)

    case 'simpleBrand02':
      return showBrandSplit(scene, looks)

    case 'simpleBrand03':
      return showBrandGroups(scene, looks)

    case 'simpleBrand04':
      return showBrandFeature(scene, looks)
  }
}

export function isBrandVariant(variant: MarketingCareersVariant): boolean {
  switch (variant) {
    case 'simpleBrand01':
    case 'simpleBrand02':
    case 'simpleBrand03':
    case 'simpleBrand04':
      return true

    case 'simple01':
    case 'simple02':
    case 'simple03':
    case 'simple04':
    case 'card01':
    case 'card02':
    case 'card03':
    case 'card04':
      return false
  }
}

export function groupOpeningsByDepartment(
  openings: readonly CareersOpening[],
): CareersOpeningGroup[] {
  const departments: string[] = []

  function rememberDepartment(opening: CareersOpening) {
    const isDepartmentKnown = departments.includes(opening.department)

    if (isDepartmentKnown == false) {
      departments.push(opening.department)
    }
  }

  function collectDepartment(department: string): CareersOpeningGroup {
    function matchesDepartment(opening: CareersOpening) {
      return opening.department === department
    }

    return {
      department,
      openings: openings.filter(matchesDepartment),
    }
  }

  openings.forEach(rememberDepartment)

  return departments.map(collectDepartment)
}

function pickFirstOpening(openings: readonly CareersOpening[]): CareersOpening {
  const firstOpening = openings[0]

  if (firstOpening == null) {
    throw new Error('A careers section needs at least one opening')
  }

  return firstOpening
}

function pickPalette(
  variant: MarketingCareersVariant,
  looks: Looks,
): CareersPalette {
  const isBrand = isBrandVariant(variant)

  if (isBrand) {
    return {
      actionVariant: 'secondary',
      badgeVariant: 'secondary',
      card: looks.cardBrand,
      chip: looks.chipBrand,
      chipLabel: looks.chipLabelBrand,
      countPlate: looks.countPlateBrand,
      countLabel: looks.countLabelBrand,
      featurePanel: looks.featureBrand,
      featureText: looks.featureTextBrand,
      groupTitle: looks.groupTitleBrand,
      meta: looks.metaBrand,
      role: looks.roleBrand,
      root: looks.rootBrand,
      rowVariant: 'secondary',
      secondaryVariant: 'secondary',
      supporting: looks.supportingBrand,
      title: looks.titleBrand,
    }
  }

  return {
    actionVariant: 'primary',
    badgeVariant: 'outline',
    card: looks.cardDefault,
    chip: looks.chipDefault,
    chipLabel: looks.chipLabelDefault,
    countPlate: looks.countPlateDefault,
    countLabel: looks.countLabelDefault,
    featurePanel: looks.featureDefault,
    featureText: looks.featureTextDefault,
    groupTitle: looks.groupTitleDefault,
    meta: looks.metaDefault,
    role: looks.roleDefault,
    root: looks.rootDefault,
    rowVariant: 'outline',
    secondaryVariant: 'outline',
    supporting: looks.supportingDefault,
    title: looks.titleDefault,
  }
}

prepareLooks(describeLooks)
