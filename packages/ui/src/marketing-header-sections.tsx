import { useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { TextField } from './text-field'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

export type MarketingHeaderAlign = 'center' | 'start' | 'spaceBetween'
export type MarketingHeaderContent =
  'none' | 'buttons' | 'tabs' | 'search' | 'email'
export type MarketingHeaderVariant = 'default' | 'brand'
export type MarketingHeaderJustify = 'center' | 'flex-start' | 'space-between'

export interface MarketingHeaderLink {
  id: string
  label: string
}

export interface MarketingHeaderAction {
  id: string
  label: string
  isPrimary?: boolean
}

export interface MarketingHeaderTab {
  id: string
  label: string
}

export interface MarketingHeaderSearch {
  label: string
  placeholder: string
}

export interface MarketingHeaderEmail {
  actionLabel: string
  confirmation: string
  label: string
  placeholder: string
  startOverLabel?: string
}

export interface MarketingHeaderSectionProps {
  style?: StyleProp<ViewStyle>
  align: MarketingHeaderAlign
  content: MarketingHeaderContent
  variant: MarketingHeaderVariant
  wordmark: string
  links: readonly MarketingHeaderLink[]
  actions?: readonly MarketingHeaderAction[]
  currentLinkId?: string | null
  email?: MarketingHeaderEmail | null
  entrance?: EntrancePreset
  search?: MarketingHeaderSearch | null
  tabs?: readonly MarketingHeaderTab[]
}

export interface MarketingHeaderContentParts {
  actions: readonly MarketingHeaderAction[]
  email: MarketingHeaderEmail | null
  search: MarketingHeaderSearch | null
  tabs: readonly MarketingHeaderTab[]
}

interface ChipProps {
  isTall?: boolean
  isPrimary: boolean
  label: string
  tone: MarketingHeaderVariant
  onPress?: (() => void) | null
}

interface HeaderLinkPlateProps {
  isCurrent: boolean
  label: string
  tone: MarketingHeaderVariant
}

interface HeaderEmailDraft {
  isSent: boolean
  typedAddress: string
  onSubmit: () => void
  onType: (nextAddress: string) => void
  onStartOver: () => void
}

interface HeaderContentAreaProps {
  content: MarketingHeaderContentParts
  emailDraft: HeaderEmailDraft
  onPickTab: (nextTab: string) => void
  onTypeSearch: (nextText: string) => void
  selectedTab: string | null
  tone: MarketingHeaderVariant
  typedSearch: string
  variant: MarketingHeaderContent
}

function HeaderChip({
  isPrimary,
  isTall = false,
  label,
  onPress = null,
  tone,
}: ChipProps) {
  const looks = useLooks(describeLooks)
  const faceLook = pickChipFaceLook(isPrimary, tone, looks)
  const labelLook = pickChipLabelLook(isPrimary, tone, looks)
  const isPressMissing = onPress == null

  function handlePress() {
    if (onPress == null) {
      return
    }

    onPress()
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isPressMissing }}
      disabled={isPressMissing}
      onPress={handlePress}
      style={[looks.chip, faceLook, isTall && looks.chipTall]}
    >
      <Text style={[looks.chipLabel, labelLook]}>{label}</Text>
    </Pressable>
  )
}

function HeaderLinkPlate({ isCurrent, label, tone }: HeaderLinkPlateProps) {
  const looks = useLooks(describeLooks)
  const currentLook = isCurrent ? looks.currentLink : null

  return (
    <View style={looks.linkPlate}>
      <Text
        accessibilityRole="link"
        accessibilityState={{ selected: isCurrent }}
        style={[looks.linkLabel, pickLinkLabelLook(tone, looks), currentLook]}
      >
        {label}
      </Text>
    </View>
  )
}

function HeaderContentArea({
  content,
  emailDraft,
  onPickTab,
  onTypeSearch,
  selectedTab,
  tone,
  typedSearch,
  variant,
}: HeaderContentAreaProps) {
  const looks = useLooks(describeLooks)

  if (variant == 'none') {
    return null
  }

  if (variant == 'buttons') {
    function showAction(action: MarketingHeaderAction) {
      return (
        <HeaderChip
          key={action.id}
          isPrimary={action.isPrimary == true}
          label={action.label}
          tone={tone}
        />
      )
    }

    return <View style={looks.cluster}>{content.actions.map(showAction)}</View>
  }

  if (variant == 'tabs') {
    const activeTab = selectedTab ?? readInitialTab(content.tabs)

    function showTab(tab: MarketingHeaderTab) {
      const isSelected = tab.id == activeTab

      function handlePress() {
        onPickTab(tab.id)
      }

      return (
        <Pressable
          key={tab.id}
          accessibilityRole="tab"
          accessibilityState={{ selected: isSelected }}
          onPress={handlePress}
          style={[looks.tab, pickTabFaceLook(isSelected, tone, looks)]}
        >
          <Text
            style={[looks.tabLabel, pickTabLabelLook(isSelected, tone, looks)]}
          >
            {tab.label}
          </Text>
        </Pressable>
      )
    }

    return <View style={looks.cluster}>{content.tabs.map(showTab)}</View>
  }

  if (variant == 'search') {
    const search = content.search

    if (search == null) {
      throw new Error('A search marketing header needs a search field')
    }

    return (
      <View style={[looks.field, tone == 'brand' && looks.brandFieldPlate]}>
        <TextField
          entrance="none"
          label={search.label}
          placeholder={search.placeholder}
          value={typedSearch}
          onChangeText={onTypeSearch}
        />
      </View>
    )
  }

  const email = content.email

  if (email == null) {
    throw new Error('An email marketing header needs an email field')
  }

  if (emailDraft.isSent) {
    let startOverChip = null

    if (email.startOverLabel != null) {
      startOverChip = (
        <HeaderChip
          isPrimary={false}
          label={email.startOverLabel}
          onPress={emailDraft.onStartOver}
          tone={tone}
        />
      )
    }

    return (
      <View style={looks.sent}>
        <Text style={[looks.confirmation, pickWordmarkLook(tone, looks)]}>
          {email.confirmation}
        </Text>
        {startOverChip}
      </View>
    )
  }

  return (
    <View style={looks.emailLine}>
      <View style={[looks.field, tone == 'brand' && looks.brandFieldPlate]}>
        <TextField
          entrance="none"
          kind="email"
          label={email.label}
          placeholder={email.placeholder}
          value={emailDraft.typedAddress}
          onChangeText={emailDraft.onType}
        />
      </View>

      <HeaderChip
        isPrimary
        isTall
        label={email.actionLabel}
        tone={tone}
        onPress={emailDraft.onSubmit}
      />
    </View>
  )
}

export function MarketingHeaderSection({
  align,
  actions = [],
  content: variant,
  currentLinkId = null,
  email = null,
  entrance = 'rise',
  links,
  search = null,
  style,
  tabs = [],
  variant: tone,
  wordmark,
}: MarketingHeaderSectionProps) {
  const looks = useLooks(describeLooks)
  const shownContent = readHeaderContent(variant, actions, tabs, search, email)
  const activeLinkId = readCurrentLinkId(links, currentLinkId)
  const [selectedTab, setSelectedTab] = useState<string | null>(
    function pickStartingTab() {
      const firstTab = shownContent.tabs[0]

      if (firstTab == null) {
        return null
      }

      return firstTab.id
    },
  )
  const [typedSearch, setTypedSearch] = useState('')
  const [typedAddress, setTypedAddress] = useState('')
  const [isEmailSent, setIsEmailSent] = useState(false)

  function handleTypeSearch(nextText: string) {
    setTypedSearch(nextText)
  }

  function handleTypeAddress(nextAddress: string) {
    setTypedAddress(nextAddress)
  }

  function handleSubmitEmail() {
    const isBlank = typedAddress == ''

    if (isBlank) {
      return
    }

    setIsEmailSent(true)
  }

  const emailDraft: HeaderEmailDraft = {
    isSent: isEmailSent,
    typedAddress,
    onSubmit: handleSubmitEmail,
    onType: handleTypeAddress,
    onStartOver: startOver,
  }

  function startOver() {
    setTypedAddress('')
    setIsEmailSent(false)
  }

  const viewport = useWindowDimensions()

  function showLink(link: MarketingHeaderLink) {
    return (
      <HeaderLinkPlate
        key={link.id}
        isCurrent={link.id == activeLinkId}
        label={link.label}
        tone={tone}
      />
    )
  }

  const isNarrow = viewport.width < phoneWidthLimit

  return (
    <Entrance preset={entrance} style={looks.fill}>
      <View style={[looks.band, pickBandLook(tone, looks), style]}>
        <View style={[looks.bar, pickAlignmentLook(align, looks)]}>
          <View style={looks.brandCluster}>
            <View style={[looks.symbol, pickSymbolLook(tone, looks)]} />
            <Text style={[looks.wordmark, pickWordmarkLook(tone, looks)]}>
              {wordmark}
            </Text>
          </View>

          <View
            style={[
              looks.links,
              pickLinksLook(align, looks),
              isNarrow && looks.linksNarrow,
            ]}
          >
            {links.map(showLink)}
          </View>

          <HeaderContentArea
            content={shownContent}
            emailDraft={emailDraft}
            onPickTab={setSelectedTab}
            onTypeSearch={handleTypeSearch}
            selectedTab={selectedTab}
            tone={tone}
            typedSearch={typedSearch}
            variant={variant}
          />
        </View>
      </View>
    </Entrance>
  )
}

const phoneWidthLimit = 700
const bandBorderWidth = 1
const chipBorderWidth = 1
const fieldWidth = 220
const symbolSize = 20

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    fill: {
      width: '100%',
    },
    band: {
      width: '100%',
      paddingHorizontal: theme.dialogPadding,
      paddingVertical: theme.actionGap * 2,
      borderBottomWidth: bandBorderWidth,
    },
    defaultBand: {
      backgroundColor: theme.background,
      borderBottomColor: theme.border,
    },
    brandBand: {
      backgroundColor: theme.primary,
      borderBottomColor: theme.primaryForeground,
    },
    bar: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.dialogGap,
      minHeight: theme.controlHeightLarge,
    },
    alignCenter: {
      justifyContent: 'center',
    },
    alignLeft: {
      justifyContent: 'flex-start',
    },
    alignSpaceBetween: {
      justifyContent: 'space-between',
    },
    brandCluster: {
      flexDirection: 'row',
      flexShrink: 0,
      alignItems: 'center',
      gap: theme.actionGap,
    },
    symbol: {
      width: symbolSize,
      height: symbolSize,
      borderRadius: theme.radiusMedium,
    },
    defaultSymbol: {
      backgroundColor: theme.primary,
    },
    brandSymbol: {
      backgroundColor: theme.primaryForeground,
    },
    wordmark: {
      fontSize: theme.bodySize,
      fontWeight: '600',
    },
    defaultWordmark: {
      color: theme.foreground,
    },
    brandWordmark: {
      color: theme.primaryForeground,
    },
    links: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.captionGap,
    },
    linksNarrow: {
      width: '100%',
      marginStart: -theme.buttonPaddingExtraSmall,
    },
    linksSpread: {
      flexGrow: 1,
      justifyContent: 'center',
    },
    linkPlate: {
      paddingHorizontal: theme.buttonPaddingExtraSmall,
      paddingVertical: theme.captionGap,
      borderRadius: theme.radiusMedium,
    },
    linkLabel: {
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    defaultLinkLabel: {
      color: theme.foreground,
    },
    brandLinkLabel: {
      color: theme.primaryForeground,
    },
    currentLink: {
      textDecorationLine: 'underline',
    },
    cluster: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    chip: {
      height: theme.controlHeightSmall,
      paddingHorizontal: theme.buttonPaddingSmall,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: chipBorderWidth,
      borderRadius: theme.radiusMedium,
    },
    chipLabel: {
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    defaultPrimaryChip: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    defaultQuietChip: {
      backgroundColor: theme.transparent,
      borderColor: theme.border,
    },
    brandPrimaryChip: {
      backgroundColor: theme.primaryForeground,
      borderColor: theme.primaryForeground,
    },
    brandQuietChip: {
      backgroundColor: theme.transparent,
      borderColor: theme.primaryForeground,
    },
    defaultPrimaryChipLabel: {
      color: theme.primaryForeground,
    },
    defaultQuietChipLabel: {
      color: theme.foreground,
    },
    brandPrimaryChipLabel: {
      color: theme.primary,
    },
    brandQuietChipLabel: {
      color: theme.primaryForeground,
    },
    tab: {
      paddingHorizontal: theme.buttonPaddingExtraSmall,
      paddingVertical: theme.captionGap,
      borderRadius: theme.radiusMedium,
    },
    tabLabel: {
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    defaultSelectedTab: {
      backgroundColor: theme.secondary,
    },
    brandSelectedTab: {
      backgroundColor: theme.primaryForeground,
    },
    idleTab: {
      backgroundColor: theme.transparent,
    },
    defaultSelectedTabLabel: {
      color: theme.foreground,
    },
    brandSelectedTabLabel: {
      color: theme.primary,
    },
    idleDefaultTabLabel: {
      color: theme.mutedForeground,
    },
    idleBrandTabLabel: {
      color: theme.primaryForeground,
    },
    field: {
      width: fieldWidth,
    },
    emailLine: {
      flexShrink: 1,
      maxWidth: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-end',
      gap: theme.actionGap,
    },
    // The field draws its label in the page ink, so on brand it needs page paper.
    brandFieldPlate: {
      padding: theme.actionGap,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.background,
    },
    chipTall: {
      height: theme.controlHeight,
    },
    sent: {
      flexShrink: 1,
      maxWidth: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.actionGap,
      minHeight: 60,
    },
    confirmation: {
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

export function readAlignmentJustify(
  alignment: MarketingHeaderAlign,
): MarketingHeaderJustify {
  switch (alignment) {
    case 'center':
      return 'center'

    case 'start':
      return 'flex-start'

    case 'spaceBetween':
      return 'space-between'
  }
}

export function readHeaderContent(
  variant: MarketingHeaderContent,
  actions: readonly MarketingHeaderAction[],
  tabs: readonly MarketingHeaderTab[],
  search: MarketingHeaderSearch | null,
  email: MarketingHeaderEmail | null,
): MarketingHeaderContentParts {
  const emptyContent: MarketingHeaderContentParts = {
    actions: [],
    email: null,
    search: null,
    tabs: [],
  }

  switch (variant) {
    case 'none':
      return emptyContent

    case 'buttons': {
      const isEmpty = actions.length == 0

      if (isEmpty) {
        throw new Error('A button marketing header needs an action')
      }

      return { ...emptyContent, actions }
    }

    case 'tabs': {
      const isEmpty = tabs.length == 0

      if (isEmpty) {
        throw new Error('A tabbed marketing header needs a tab')
      }

      return { ...emptyContent, tabs }
    }

    case 'search': {
      const isMissing = search == null

      if (isMissing) {
        throw new Error('A search marketing header needs a search field')
      }

      return { ...emptyContent, search }
    }

    case 'email': {
      const isMissing = email == null

      if (isMissing) {
        throw new Error('An email marketing header needs an email field')
      }

      return { ...emptyContent, email }
    }
  }
}

export function readInitialTab(tabs: readonly MarketingHeaderTab[]): string {
  const firstTab = tabs[0]

  if (firstTab == null) {
    throw new Error('A tabbed marketing header needs a tab')
  }

  return firstTab.id
}

export function readCurrentLinkId(
  links: readonly MarketingHeaderLink[],
  passedId: string | null,
): string | null {
  const firstLink = links[0]

  if (passedId != null) {
    function hasPassedId(link: MarketingHeaderLink) {
      return link.id == passedId
    }

    const isPassedKnown = links.some(hasPassedId)

    if (isPassedKnown) {
      return passedId
    }
  }

  if (firstLink == null) {
    return null
  }

  return firstLink.id
}

function pickAlignmentLook(
  alignment: MarketingHeaderAlign,
  looks: Looks,
): StyleProp<ViewStyle> {
  const justify = readAlignmentJustify(alignment)

  if (justify == 'center') {
    return looks.alignCenter
  }

  if (justify == 'space-between') {
    return looks.alignSpaceBetween
  }

  return looks.alignLeft
}

function pickLinksLook(
  alignment: MarketingHeaderAlign,
  looks: Looks,
): ViewStyle {
  const isSpaceBetween = alignment == 'spaceBetween'

  if (isSpaceBetween) {
    return looks.linksSpread
  }

  return {
    flexGrow: 0,
  }
}

function pickBandLook(tone: MarketingHeaderVariant, looks: Looks): ViewStyle {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return looks.brandBand
  }

  return looks.defaultBand
}

function pickSymbolLook(tone: MarketingHeaderVariant, looks: Looks): ViewStyle {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return looks.brandSymbol
  }

  return looks.defaultSymbol
}

function pickWordmarkLook(
  tone: MarketingHeaderVariant,
  looks: Looks,
): TextStyle {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return looks.brandWordmark
  }

  return looks.defaultWordmark
}

function pickLinkLabelLook(
  tone: MarketingHeaderVariant,
  looks: Looks,
): TextStyle {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return looks.brandLinkLabel
  }

  return looks.defaultLinkLabel
}

function pickChipFaceLook(
  isPrimary: boolean,
  tone: MarketingHeaderVariant,
  looks: Looks,
): ViewStyle {
  const isBrand = tone == 'brand'

  if (isPrimary && isBrand) {
    return looks.brandPrimaryChip
  }

  if (isPrimary) {
    return looks.defaultPrimaryChip
  }

  if (isBrand) {
    return looks.brandQuietChip
  }

  return looks.defaultQuietChip
}

function pickChipLabelLook(
  isPrimary: boolean,
  tone: MarketingHeaderVariant,
  looks: Looks,
): TextStyle {
  const isBrand = tone == 'brand'

  if (isPrimary && isBrand) {
    return looks.brandPrimaryChipLabel
  }

  if (isPrimary) {
    return looks.defaultPrimaryChipLabel
  }

  if (isBrand) {
    return looks.brandQuietChipLabel
  }

  return looks.defaultQuietChipLabel
}

function pickTabFaceLook(
  isSelected: boolean,
  tone: MarketingHeaderVariant,
  looks: Looks,
): ViewStyle {
  const isBrand = tone == 'brand'

  if (isSelected && isBrand) {
    return looks.brandSelectedTab
  }

  if (isSelected) {
    return looks.defaultSelectedTab
  }

  return looks.idleTab
}

function pickTabLabelLook(
  isSelected: boolean,
  tone: MarketingHeaderVariant,
  looks: Looks,
): TextStyle {
  const isBrand = tone == 'brand'

  if (isSelected && isBrand) {
    return looks.brandSelectedTabLabel
  }

  if (isSelected) {
    return looks.defaultSelectedTabLabel
  }

  if (isBrand) {
    return looks.idleBrandTabLabel
  }

  return looks.idleDefaultTabLabel
}

prepareLooks(describeLooks)
