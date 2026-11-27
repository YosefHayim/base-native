import { useState } from 'react'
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
import { TextField } from './text-field'
import { theme } from './theme'

export type MarketingHeaderAlignment = 'center' | 'left' | 'spaceBetween'
export type MarketingHeaderContent =
  | 'none'
  | 'buttons'
  | 'tabs'
  | 'search'
  | 'email'
export type MarketingHeaderTone = 'default' | 'brand'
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
}

export interface MarketingHeaderSectionProps {
  alignment: MarketingHeaderAlignment
  content: MarketingHeaderContent
  tone: MarketingHeaderTone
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
  isPrimary: boolean
  label: string
  tone: MarketingHeaderTone
  onPress?: (() => void) | null
}

interface HeaderLinkPlateProps {
  isCurrent: boolean
  label: string
  tone: MarketingHeaderTone
}

interface HeaderEmailDraft {
  isSent: boolean
  typedAddress: string
  onSubmit: () => void
  onType: (nextAddress: string) => void
}

interface HeaderContentAreaProps {
  content: MarketingHeaderContentParts
  emailDraft: HeaderEmailDraft
  onPickTab: (nextTab: string) => void
  onTypeSearch: (nextText: string) => void
  selectedTab: string | null
  tone: MarketingHeaderTone
  typedSearch: string
  variant: MarketingHeaderContent
}

function HeaderChip({ isPrimary, label, onPress = null, tone }: ChipProps) {
  const faceLook = pickChipFaceLook(isPrimary, tone)
  const labelLook = pickChipLabelLook(isPrimary, tone)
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
      style={[looks.chip, faceLook]}
    >
      <Text style={[looks.chipLabel, labelLook]}>{label}</Text>
    </Pressable>
  )
}

function HeaderLinkPlate({ isCurrent, label, tone }: HeaderLinkPlateProps) {
  const currentLook = isCurrent ? looks.currentLink : null

  return (
    <View style={looks.linkPlate}>
      <Text
        accessibilityRole="link"
        accessibilityState={{ selected: isCurrent }}
        style={[looks.linkLabel, pickLinkLabelLook(tone), currentLook]}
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
          style={[looks.tab, pickTabFaceLook(isSelected, tone)]}
        >
          <Text style={[looks.tabLabel, pickTabLabelLook(isSelected, tone)]}>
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
      <View style={looks.field}>
        <TextField
          entrance="none"
          label={search.label}
          placeholder={search.placeholder}
          typedText={typedSearch}
          onType={onTypeSearch}
        />
      </View>
    )
  }

  const email = content.email

  if (email == null) {
    throw new Error('An email marketing header needs an email field')
  }

  if (emailDraft.isSent) {
    return (
      <Text style={[looks.confirmation, pickWordmarkLook(tone)]}>
        {email.confirmation}
      </Text>
    )
  }

  return (
    <View style={looks.emailLine}>
      <View style={looks.field}>
        <TextField
          entrance="none"
          fieldKind="email"
          label={email.label}
          placeholder={email.placeholder}
          typedText={emailDraft.typedAddress}
          onType={emailDraft.onType}
        />
      </View>

      <HeaderChip
        isPrimary
        label={email.actionLabel}
        tone={tone}
        onPress={emailDraft.onSubmit}
      />
    </View>
  )
}

export function MarketingHeaderSection({
  alignment,
  actions = [],
  content: variant,
  currentLinkId = null,
  email = null,
  entrance = 'rise',
  links,
  search = null,
  tabs = [],
  tone,
  wordmark,
}: MarketingHeaderSectionProps) {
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
  }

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

  return (
    <Entrance preset={entrance} style={looks.fill}>
      <View style={[looks.band, pickBandLook(tone)]}>
        <View style={[looks.bar, pickAlignmentLook(alignment)]}>
          <View style={looks.brandCluster}>
            <View style={[looks.symbol, pickSymbolLook(tone)]} />
            <Text style={[looks.wordmark, pickWordmarkLook(tone)]}>
              {wordmark}
            </Text>
          </View>

          <View style={[looks.links, pickLinksLook(alignment)]}>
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

const bandBorderWidth = 1
const chipBorderWidth = 1
const fieldWidth = 220
const symbolSize = 20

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
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    gap: theme.actionGap,
  },
  confirmation: {
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
})

export function readAlignmentJustify(
  alignment: MarketingHeaderAlignment,
): MarketingHeaderJustify {
  switch (alignment) {
    case 'center':
      return 'center'

    case 'left':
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
  alignment: MarketingHeaderAlignment,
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

function pickLinksLook(alignment: MarketingHeaderAlignment): ViewStyle {
  const isSpaceBetween = alignment == 'spaceBetween'

  if (isSpaceBetween) {
    return looks.linksSpread
  }

  return {
    flexGrow: 0,
  }
}

function pickBandLook(tone: MarketingHeaderTone): ViewStyle {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return looks.brandBand
  }

  return looks.defaultBand
}

function pickSymbolLook(tone: MarketingHeaderTone): ViewStyle {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return looks.brandSymbol
  }

  return looks.defaultSymbol
}

function pickWordmarkLook(tone: MarketingHeaderTone): TextStyle {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return looks.brandWordmark
  }

  return looks.defaultWordmark
}

function pickLinkLabelLook(tone: MarketingHeaderTone): TextStyle {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return looks.brandLinkLabel
  }

  return looks.defaultLinkLabel
}

function pickChipFaceLook(
  isPrimary: boolean,
  tone: MarketingHeaderTone,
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
  tone: MarketingHeaderTone,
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
  tone: MarketingHeaderTone,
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
  tone: MarketingHeaderTone,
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
