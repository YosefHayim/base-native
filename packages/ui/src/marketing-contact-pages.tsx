import { type ReactElement, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { TextField } from './text-field'
import { Textarea } from './textarea'
import { theme } from './theme'

export type ContactPage =
  | 'simpleForm'
  | 'formWithMap'
  | 'formWithImage'
  | 'simpleLinks'
  | 'map'
  | 'simpleIcons'
  | 'iconsWithForm'
  | 'iconsWithImage'
  | 'iconCards'
  | 'featureTabsWithMap'

export interface ContactChannel {
  id: string
  label: string
  detail: string
}

export interface ContactPageWords {
  eyebrow: string
  supporting: string
  title: string
}

export interface ContactWords {
  brand: string
  channels: readonly ContactChannel[]
  emailLabel: string
  emailPlaceholder: string
  footerNote: string
  formTitle: string
  imageLabel: string
  imageNote: string
  linksNote: string
  linksTitle: string
  mapLabel: string
  mapNote: string
  messageLabel: string
  messagePlaceholder: string
  nameLabel: string
  namePlaceholder: string
  navAction: string
  navCompany: string
  navContact: string
  navProduct: string
  pages: Record<ContactPage, ContactPageWords>
  sendLabel: string
  sentLine: string
  tabLines: readonly string[]
  tabNote: string
  tabs: readonly string[]
}

interface ContactScreenProps {
  page: ContactPage
  words: ContactWords
  entrance?: EntrancePreset
}

export type ContactArrangement =
  | 'form'
  | 'formMap'
  | 'formImage'
  | 'links'
  | 'map'
  | 'icons'
  | 'iconsForm'
  | 'iconsImage'
  | 'cards'
  | 'tabsMap'

export interface ContactLayout {
  arrangement: ContactArrangement
  isCentered: boolean
  isSplit: boolean
}

interface ContactNavLink {
  id: string
  label: string
}

interface ContactTopBarProps {
  words: ContactWords
}

interface ContactHeadingProps {
  isCentered: boolean
  words: ContactPageWords
}

interface ContactFormProps {
  words: ContactWords
}

interface SentNoteProps {
  isVisible: boolean
  line: string
}

interface ContactPanelProps {
  caption: string
  label: string
  panelKind: 'image' | 'map'
}

type ChannelArrangement = 'cards' | 'inline'

interface ChannelListProps {
  channels: readonly ContactChannel[]
  arrangement: ChannelArrangement
}

interface ChannelPlateProps {
  arrangement: ChannelArrangement
  channel: ContactChannel
}

interface ContactLinkListProps {
  channels: readonly ContactChannel[]
  note: string
  title: string
}

interface ContactTabsProps {
  note: string
  tabLines: readonly string[]
  tabs: readonly string[]
}

interface ContactBodyProps {
  layout: ContactLayout
  words: ContactWords
}

interface ContactFooterProps {
  note: string
}

function showNavLink(link: ContactNavLink) {
  return (
    <Button
      key={link.id}
      label={link.label}
      size="small"
      variant="ghost"
      entrance="none"
    />
  )
}

function ContactTopBar({ words }: ContactTopBarProps) {
  const navLinks: readonly ContactNavLink[] = [
    { id: 'product', label: words.navProduct },
    { id: 'company', label: words.navCompany },
    { id: 'contact', label: words.navContact },
  ]

  return (
    <View style={looks.topBar}>
      <Text style={looks.brand}>{words.brand}</Text>

      <View style={looks.nav}>{navLinks.map(showNavLink)}</View>

      <Button label={words.navAction} size="small" entrance="none" />
    </View>
  )
}

function ContactHeading({ isCentered, words }: ContactHeadingProps) {
  const headingLook = pickHeadingLook(isCentered)
  const textLook = pickCenteredTextLook(isCentered)

  return (
    <View style={headingLook}>
      <Text style={looks.eyebrow}>{words.eyebrow}</Text>
      <Text accessibilityRole="header" style={[looks.headingTitle, textLook]}>
        {words.title}
      </Text>
      <Text style={[looks.headingNote, textLook]}>{words.supporting}</Text>
    </View>
  )
}

function SentNote({ isVisible, line }: SentNoteProps) {
  const isNoteHidden = isVisible == false

  if (isNoteHidden) {
    return null
  }

  return (
    <Text accessibilityLiveRegion="polite" style={looks.sent}>
      {line}
    </Text>
  )
}

function ContactForm({ words }: ContactFormProps) {
  const [typedName, setTypedName] = useState('')
  const [typedEmail, setTypedEmail] = useState('')
  const [typedMessage, setTypedMessage] = useState('')
  const [isSent, setIsSent] = useState(false)

  function handleNameType(nextName: string) {
    setTypedName(nextName)
    setIsSent(false)
  }

  function handleEmailType(nextEmail: string) {
    setTypedEmail(nextEmail)
    setIsSent(false)
  }

  function handleMessageType(nextMessage: string) {
    setTypedMessage(nextMessage)
    setIsSent(false)
  }

  const isFormEmpty = typedName == '' || typedEmail == '' || typedMessage == ''

  function handleSendPress() {
    if (isFormEmpty) {
      return
    }

    setIsSent(true)
  }

  return (
    <View style={looks.form}>
      <Text style={looks.formTitle}>{words.formTitle}</Text>

      <TextField
        fieldKind="text"
        label={words.nameLabel}
        placeholder={words.namePlaceholder}
        typedText={typedName}
        onType={handleNameType}
      />

      <TextField
        fieldKind="email"
        label={words.emailLabel}
        placeholder={words.emailPlaceholder}
        typedText={typedEmail}
        onType={handleEmailType}
      />

      <Text style={looks.fieldCaption}>{words.messageLabel}</Text>
      <Textarea
        placeholder={words.messagePlaceholder}
        value={typedMessage}
        onChangeText={handleMessageType}
      />

      <Button
        label={words.sendLabel}
        isDisabled={isFormEmpty}
        onPress={handleSendPress}
      />

      <SentNote isVisible={isSent} line={words.sentLine} />
    </View>
  )
}

function ContactPanel({ caption, label, panelKind }: ContactPanelProps) {
  const panelLook = pickPanelLook(panelKind)

  return (
    <View style={[looks.panel, panelLook]}>
      <Text style={looks.panelLabel}>{label}</Text>
      <Text style={looks.panelCaption}>{caption}</Text>
    </View>
  )
}

function ChannelPlate({ arrangement, channel }: ChannelPlateProps) {
  const plateLook = pickChannelLook(arrangement)
  const isDetailHidden = arrangement == 'inline'

  return (
    <View style={[looks.channel, plateLook]}>
      <Text style={looks.channelLabel}>{channel.label}</Text>

      {isDetailHidden ? null : (
        <Text style={looks.channelDetail}>{channel.detail}</Text>
      )}
    </View>
  )
}

function ChannelList({ channels, arrangement }: ChannelListProps) {
  function showChannel(channel: ContactChannel) {
    return (
      <ChannelPlate
        key={channel.id}
        arrangement={arrangement}
        channel={channel}
      />
    )
  }

  const listLook = pickChannelListLook(arrangement)

  return <View style={listLook}>{channels.map(showChannel)}</View>
}

function ContactLinkList({ channels, note, title }: ContactLinkListProps) {
  function showLink(channel: ContactChannel) {
    return (
      <View key={channel.id} style={looks.linkLine}>
        <Text style={looks.channelLabel}>{channel.label}</Text>
        <Text style={looks.channelDetail}>{channel.detail}</Text>
      </View>
    )
  }

  return (
    <View style={looks.linkList}>
      <Text style={looks.sectionTitle}>{title}</Text>
      <Text style={looks.sectionNote}>{note}</Text>
      {channels.map(showLink)}
    </View>
  )
}

function ContactTabs({ note, tabLines, tabs }: ContactTabsProps) {
  const [selectedTab, setSelectedTab] = useState(0)
  const currentLine = tabLines[selectedTab] ?? note

  function showTab(tab: string, index: number) {
    const isSelected = index == selectedTab
    const tabLook = isSelected ? looks.tabSelected : looks.tab
    const labelLook = isSelected ? looks.tabLabelSelected : looks.tabLabel

    function handleTabPress() {
      setSelectedTab(index)
    }

    return (
      <Pressable
        key={tab}
        accessibilityRole="tab"
        accessibilityState={{ selected: isSelected }}
        onPress={handleTabPress}
        style={tabLook}
      >
        <Text style={labelLook}>{tab}</Text>
      </Pressable>
    )
  }

  return (
    <View style={looks.tabs}>
      <View style={looks.tabRow}>{tabs.map(showTab)}</View>
      <Text style={looks.tabLine}>{currentLine}</Text>
      <Text style={looks.tabNote}>{note}</Text>
    </View>
  )
}

function ContactFooter({ note }: ContactFooterProps) {
  return (
    <View style={looks.footer}>
      <Text style={looks.footerNote}>{note}</Text>
    </View>
  )
}

function ContactBody({ layout, words }: ContactBodyProps) {
  switch (layout.arrangement) {
    case 'form':
      return (
        <View style={looks.center}>
          <ContactForm words={words} />
        </View>
      )

    case 'formMap':
      return (
        <View style={looks.split}>
          <View style={looks.grow}>
            <ContactForm words={words} />
          </View>

          <View style={looks.grow}>
            <ContactPanel
              caption={words.mapNote}
              label={words.mapLabel}
              panelKind="map"
            />
          </View>
        </View>
      )

    case 'formImage':
      return (
        <View style={looks.split}>
          <View style={looks.grow}>
            <ContactForm words={words} />
          </View>

          <View style={looks.grow}>
            <ContactPanel
              caption={words.imageNote}
              label={words.imageLabel}
              panelKind="image"
            />
          </View>
        </View>
      )

    case 'links':
      return (
        <View style={looks.center}>
          <ContactLinkList
            channels={words.channels}
            note={words.linksNote}
            title={words.linksTitle}
          />
        </View>
      )

    case 'map':
      return (
        <View style={looks.stack}>
          <ChannelList arrangement="cards" channels={words.channels} />

          <ContactPanel
            caption={words.mapNote}
            label={words.mapLabel}
            panelKind="map"
          />
        </View>
      )

    case 'icons':
      return <ChannelList arrangement="inline" channels={words.channels} />

    case 'iconsForm':
      return (
        <View style={looks.stack}>
          <ChannelList arrangement="inline" channels={words.channels} />

          <View style={looks.center}>
            <ContactForm words={words} />
          </View>
        </View>
      )

    case 'iconsImage':
      return (
        <View style={looks.split}>
          <ChannelList arrangement="cards" channels={words.channels} />

          <ContactPanel
            caption={words.imageNote}
            label={words.imageLabel}
            panelKind="image"
          />
        </View>
      )

    case 'cards':
      return <ChannelList arrangement="cards" channels={words.channels} />

    case 'tabsMap':
      return (
        <View style={looks.stack}>
          <ContactTabs
            note={words.tabNote}
            tabLines={words.tabLines}
            tabs={words.tabs}
          />

          <ContactPanel
            caption={words.mapNote}
            label={words.mapLabel}
            panelKind="map"
          />
        </View>
      )
  }
}

export function ContactScreen({
  page,
  words,
  entrance = 'rise',
}: ContactScreenProps): ReactElement {
  const layout = readContactLayout(page)
  const pageWords = words.pages[page]
  const bodyLook = pickBodyLook(layout.isSplit)

  return (
    <Entrance preset={entrance} style={looks.screen}>
      <ContactTopBar words={words} />

      <View style={bodyLook}>
        <ContactHeading isCentered={layout.isCentered} words={pageWords} />
        <ContactBody layout={layout} words={words} />
      </View>

      <ContactFooter note={words.footerNote} />
    </Entrance>
  )
}

const ROW_DIRECTION = 'row' as const
const CENTER_ALIGN = 'center' as const
const STRONG_WEIGHT = '600' as const
const pageMaxWidth = 960
const contentMaxWidth = 760
const formMaxWidth = 440
const headingMaxWidth = 560
const panelMinHeight = 200
const channelMinWidth = 180
const borderWidth = 1

const looks = StyleSheet.create({
  screen: {
    width: '100%',
    gap: theme.dialogGap,
    backgroundColor: theme.background,
  },
  topBar: {
    flexDirection: ROW_DIRECTION,
    alignItems: CENTER_ALIGN,
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: theme.actionGap,
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: theme.actionGap,
    borderBottomWidth: borderWidth,
    borderBottomColor: theme.border,
  },
  brand: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: STRONG_WEIGHT,
  },
  nav: {
    flexDirection: ROW_DIRECTION,
    alignItems: CENTER_ALIGN,
    flexWrap: 'wrap',
    gap: theme.captionGap,
  },
  bodyNarrow: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: contentMaxWidth,
    padding: theme.dialogPadding,
    gap: theme.dialogGap,
  },
  bodyWide: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: pageMaxWidth,
    padding: theme.dialogPadding,
    gap: theme.dialogGap,
  },
  heading: {
    width: '100%',
    maxWidth: headingMaxWidth,
    gap: theme.captionGap,
  },
  headingCentered: {
    width: '100%',
    maxWidth: headingMaxWidth,
    alignSelf: CENTER_ALIGN,
    alignItems: CENTER_ALIGN,
    gap: theme.captionGap,
  },
  centeredText: {
    textAlign: CENTER_ALIGN,
  },
  eyebrow: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    fontWeight: STRONG_WEIGHT,
    textTransform: 'uppercase',
  },
  headingTitle: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: STRONG_WEIGHT,
  },
  headingNote: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
    lineHeight: 24,
  },
  center: {
    width: '100%',
    alignItems: CENTER_ALIGN,
  },
  split: {
    width: '100%',
    flexDirection: ROW_DIRECTION,
    alignItems: 'stretch',
    flexWrap: 'wrap',
    gap: theme.dialogGap,
  },
  grow: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: channelMinWidth,
  },
  stack: {
    width: '100%',
    gap: theme.dialogGap,
  },
  form: {
    width: '100%',
    maxWidth: formMaxWidth,
    gap: theme.dialogGap,
    padding: theme.dialogPadding,
    borderWidth: borderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.card,
  },
  formTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: STRONG_WEIGHT,
  },
  fieldCaption: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  sent: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: STRONG_WEIGHT,
  },
  panel: {
    flexGrow: 1,
    minWidth: channelMinWidth,
    minHeight: panelMinHeight,
    justifyContent: 'center',
    gap: theme.actionGap,
    padding: theme.dialogGap,
    borderWidth: borderWidth,
    borderRadius: theme.radiusLarge,
  },
  panelMap: {
    borderColor: theme.border,
    borderStyle: 'dashed',
    backgroundColor: theme.secondary,
  },
  panelImage: {
    borderColor: theme.border,
    backgroundColor: theme.accent,
  },
  panelLabel: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: STRONG_WEIGHT,
  },
  panelCaption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  channelRow: {
    width: '100%',
    flexDirection: ROW_DIRECTION,
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  channelCards: {
    width: '100%',
    flexDirection: ROW_DIRECTION,
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  channel: {
    gap: theme.captionGap,
  },
  channelInline: {
    paddingHorizontal: theme.buttonPaddingSmall,
    paddingVertical: theme.actionGap,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  channelCard: {
    flexGrow: 1,
    minWidth: channelMinWidth,
    gap: theme.captionGap,
    padding: theme.dialogGap,
    borderWidth: borderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.card,
  },
  channelLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: STRONG_WEIGHT,
  },
  channelDetail: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  linkList: {
    width: '100%',
    maxWidth: headingMaxWidth,
    alignSelf: CENTER_ALIGN,
    gap: theme.captionGap,
  },
  linkLine: {
    gap: theme.captionGap,
    paddingVertical: theme.actionGap,
    borderBottomWidth: borderWidth,
    borderBottomColor: theme.border,
  },
  sectionTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: STRONG_WEIGHT,
  },
  sectionNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  tabs: {
    width: '100%',
    gap: theme.dialogGap,
    padding: theme.dialogGap,
    borderWidth: borderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.card,
  },
  tabRow: {
    flexDirection: ROW_DIRECTION,
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  tab: {
    paddingHorizontal: theme.buttonPaddingSmall,
    paddingVertical: theme.actionGap,
    borderWidth: borderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
  },
  tabSelected: {
    paddingHorizontal: theme.buttonPaddingSmall,
    paddingVertical: theme.actionGap,
    borderWidth: borderWidth,
    borderColor: theme.primary,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.primary,
  },
  tabLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: STRONG_WEIGHT,
  },
  tabLabelSelected: {
    color: theme.primaryForeground,
    fontSize: theme.labelSize,
    fontWeight: STRONG_WEIGHT,
  },
  tabLine: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: STRONG_WEIGHT,
  },
  tabNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  footer: {
    alignItems: CENTER_ALIGN,
    padding: theme.dialogGap,
    borderTopWidth: borderWidth,
    borderTopColor: theme.border,
  },
  footerNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

function pickBodyLook(isSplit: boolean) {
  if (isSplit) {
    return looks.bodyWide
  }

  return looks.bodyNarrow
}

function pickHeadingLook(isCentered: boolean) {
  if (isCentered) {
    return looks.headingCentered
  }

  return looks.heading
}

function pickCenteredTextLook(isCentered: boolean) {
  if (isCentered) {
    return looks.centeredText
  }

  return null
}

function pickPanelLook(panelKind: 'image' | 'map') {
  if (panelKind == 'map') {
    return looks.panelMap
  }

  return looks.panelImage
}

function pickChannelLook(arrangement: ChannelArrangement) {
  if (arrangement == 'inline') {
    return looks.channelInline
  }

  return looks.channelCard
}

function pickChannelListLook(arrangement: ChannelArrangement) {
  if (arrangement == 'inline') {
    return looks.channelRow
  }

  return looks.channelCards
}

export function readContactLayout(page: ContactPage): ContactLayout {
  switch (page) {
    case 'simpleForm':
      return { arrangement: 'form', isCentered: true, isSplit: false }

    case 'formWithMap':
      return { arrangement: 'formMap', isCentered: false, isSplit: true }

    case 'formWithImage':
      return { arrangement: 'formImage', isCentered: false, isSplit: true }

    case 'simpleLinks':
      return { arrangement: 'links', isCentered: true, isSplit: false }

    case 'map':
      return { arrangement: 'map', isCentered: false, isSplit: false }

    case 'simpleIcons':
      return { arrangement: 'icons', isCentered: false, isSplit: false }

    case 'iconsWithForm':
      return { arrangement: 'iconsForm', isCentered: false, isSplit: false }

    case 'iconsWithImage':
      return { arrangement: 'iconsImage', isCentered: false, isSplit: true }

    case 'iconCards':
      return { arrangement: 'cards', isCentered: false, isSplit: false }

    case 'featureTabsWithMap':
      return { arrangement: 'tabsMap', isCentered: false, isSplit: false }
  }
}
