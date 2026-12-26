import { type ReactElement, useState } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'

import { Button, type ButtonVariant } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs'
import { type FieldKind, TextField } from './text-field'
import { Textarea } from './textarea'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

export type MarketingContactLayout =
  | 'simpleForm'
  | 'formWithMap'
  | 'formWithImage'
  | 'simpleLinks'
  | 'map'
  | 'simpleIcons'
  | 'iconsWithForm'
  | 'iconsWithImage'
  | 'iconsWithMap'
  | 'iconCards'
  | 'centeredMap'
  | 'featureTabsWithMap'
  | 'vectorMap'

export type MarketingContactVariant = 'default' | 'soft' | 'brand'

export type MarketingContactAlign = 'start' | 'center'

export type MarketingContactMap = 'street' | 'grid' | 'vector'

export type MarketingContactGlyph = 'mail' | 'phone' | 'pin' | 'clock' | 'chat'

export interface MarketingContactField {
  id: string
  label: string
  placeholder: string
  kind: FieldKind
}

export interface MarketingContactLink {
  id: string
  label: string
  detail: string
}

export interface MarketingContactItem {
  id: string
  glyph: MarketingContactGlyph
  title: string
  detail: string
}

export interface MarketingContactTab {
  id: string
  label: string
  title: string
  detail: string
}

export interface MarketingContactCopy {
  eyebrow: string
  title: string
  description: string
  submitLabel: string
  linkAction: string
  confirmation: string
  problem?: string
  messageLabel: string
  messagePlaceholder: string
  imageLabel: string
  mapLabel: string
  mapCaption: string
  linksTitle: string
  officeTitle: string
  officeDetail: string
  hoursTitle: string
  hoursDetail: string
  fields: readonly MarketingContactField[]
  links: readonly MarketingContactLink[]
  items: readonly MarketingContactItem[]
  tabs: readonly MarketingContactTab[]
}

export interface MarketingContactDraft {
  fields: Readonly<Record<string, string>>
  message: string
}

export interface MarketingContactSectionProps {
  align?: MarketingContactAlign
  copy: MarketingContactCopy
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
  framed?: boolean
  layout: MarketingContactLayout
  map?: MarketingContactMap
  variant?: MarketingContactVariant
  onLinkPress?: (linkId: string) => void
}

// The handler travels with the words, so every layout hands it to its links.
interface ContactContent extends MarketingContactCopy {
  onLinkPress?: ((linkId: string) => void) | undefined
}

interface ContactLinksProps {
  copy: ContactContent
  tone: MarketingContactVariant
}

interface GlyphMarkProps {
  color: string
  glyph: MarketingContactGlyph
}

interface ContactIconProps {
  glyph: MarketingContactGlyph
  tone: MarketingContactVariant
}

interface CopyToneProps {
  copy: MarketingContactCopy
  tone: MarketingContactVariant
}

interface ContactMapProps {
  caption: string
  kind: MarketingContactMap
  label: string
}

interface ContactFieldProps {
  field: MarketingContactField
  onType: (fieldId: string, nextText: string) => void
  typedText: string
  isInvalid: boolean
}

interface ContactItemsProps {
  cards: boolean
  items: readonly MarketingContactItem[]
  tone: MarketingContactVariant
}

interface ContactTabsProps extends CopyToneProps {
  map: MarketingContactMap
}

interface SectionHeadingProps extends CopyToneProps {
  align: MarketingContactAlign
}

interface ConfirmationProps {
  line: string | null
  tone: MarketingContactVariant
}

interface BodyProps extends CopyToneProps {
  layout: MarketingContactLayout
  map: MarketingContactMap
}

interface MapNode {
  x: number
  y: number
}

function ContactGlyphMark({ color, glyph }: GlyphMarkProps): ReactElement {
  const stroke = {
    fill: 'none' as const,
    stroke: color,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    strokeWidth: GLYPH_STROKE_WIDTH,
  }

  switch (glyph) {
    case 'mail':
      return (
        <Svg height={GLYPH_SIZE} viewBox={GLYPH_VIEW_BOX} width={GLYPH_SIZE}>
          <Rect {...stroke} height={14} rx={2} width={18} x={3} y={5} />
          <Path {...stroke} d="m4.5 7 7.5 6 7.5-6" />
        </Svg>
      )

    case 'phone':
      return (
        <Svg height={GLYPH_SIZE} viewBox={GLYPH_VIEW_BOX} width={GLYPH_SIZE}>
          <Path
            {...stroke}
            d="M7.2 3.2 9.7 6 8 8.7c1.1 2 2.6 3.5 4.6 4.6l2.7-1.7 2.8 2.5-1 3c-.2.7-.9 1.1-1.6 1C8.2 17.9 3.1 12.8 2.7 5.8c-.1-.7.3-1.4 1-1.6Z"
          />
        </Svg>
      )

    case 'pin':
      return (
        <Svg height={GLYPH_SIZE} viewBox={GLYPH_VIEW_BOX} width={GLYPH_SIZE}>
          <Path
            {...stroke}
            d="M12 21s6.8-6.1 6.8-11a6.8 6.8 0 1 0-13.6 0C5.2 14.9 12 21 12 21Z"
          />
          <Circle {...stroke} cx={12} cy={10} r={2.6} />
        </Svg>
      )

    case 'clock':
      return (
        <Svg height={GLYPH_SIZE} viewBox={GLYPH_VIEW_BOX} width={GLYPH_SIZE}>
          <Circle {...stroke} cx={12} cy={12} r={8.5} />
          <Path {...stroke} d="M12 7v5.3l3.4 2" />
        </Svg>
      )

    case 'chat':
      return (
        <Svg height={GLYPH_SIZE} viewBox={GLYPH_VIEW_BOX} width={GLYPH_SIZE}>
          <Path {...stroke} d="M4 5.5h16v10H9.5L4 19.5v-14Z" />
          <Path {...stroke} d="M8 9.5h8M8 12.5h5" />
        </Svg>
      )
  }
}

function ContactIcon({ glyph, tone }: ContactIconProps): ReactElement {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const plateLook = pickIconPlateLook(tone, looks)
  const markColor = pickIconColor(tone, theme)

  return (
    <View style={[looks.iconPlate, plateLook]}>
      <ContactGlyphMark color={markColor} glyph={glyph} />
    </View>
  )
}

function ContactMap({ caption, kind, label }: ContactMapProps): ReactElement {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const roads: readonly string[] = MAP_ROADS[kind]
  const nodes: readonly MapNode[] = MAP_NODES[kind]

  function showRoad(road: string) {
    return (
      <Path
        d={road}
        fill="none"
        key={road}
        stroke={theme.border}
        strokeWidth={ROAD_WIDTH}
      />
    )
  }

  function showNode(node: MapNode) {
    return (
      <Circle
        cx={node.x}
        cy={node.y}
        fill={theme.border}
        key={`${node.x}-${node.y}`}
        r={NODE_RADIUS}
      />
    )
  }

  return (
    <View style={[looks.shell, looks.mapPanel, looks.shellPlain]}>
      <View style={looks.mapFrame}>
        <Svg height={MAP_HEIGHT} viewBox={MAP_VIEW_BOX} width="100%">
          <Rect
            fill={theme.secondary}
            height={MAP_HEIGHT}
            width={MAP_WIDTH}
            x={0}
            y={0}
          />
          {roads.map(showRoad)}
          {nodes.map(showNode)}
          <Path d={MAP_PIN_PATH} fill={theme.primary} />
          <Circle
            cx={PIN_CENTER_X}
            cy={PIN_CENTER_Y}
            fill={theme.primaryForeground}
            r={PIN_DOT_RADIUS}
          />
        </Svg>
      </View>

      <Text style={looks.mapLabel}>{label}</Text>
      <Text style={looks.mapCaption}>{caption}</Text>
    </View>
  )
}

function ContactImagePanel({ label }: { label: string }): ReactElement {
  const looks = useLooks(describeLooks)

  return (
    <View style={[looks.shell, looks.imageFrame, looks.shellPlain]}>
      <View style={looks.imageBand} />
      <View style={looks.imageTile} />
      <View style={looks.imageTileSmall} />
      <Text style={looks.imageLabel}>{label}</Text>
    </View>
  )
}

function SectionHeading({
  align,
  copy,
  tone,
}: SectionHeadingProps): ReactElement {
  const looks = useLooks(describeLooks)
  const alignLook = pickAlignLook(align, looks)
  const textLook = pickTextLook(tone, looks)
  const mutedLook = pickMutedLook(tone, looks)

  return (
    <View style={[looks.heading, alignLook]}>
      <Text style={[looks.eyebrow, mutedLook]}>{copy.eyebrow}</Text>
      <Text accessibilityRole="header" style={[looks.title, textLook]}>
        {copy.title}
      </Text>
      <Text style={[looks.supporting, mutedLook]}>{copy.description}</Text>
    </View>
  )
}

function ConfirmationLine({
  line,
  tone,
}: ConfirmationProps): ReactElement | null {
  const looks = useLooks(describeLooks)
  const isLineMissing = line == null

  if (isLineMissing) {
    return null
  }

  return (
    <Text
      accessibilityLiveRegion="polite"
      style={[looks.confirmation, pickTextLook(tone, looks)]}
    >
      {line}
    </Text>
  )
}

function ContactField({
  field,
  onType,
  typedText,
  isInvalid,
}: ContactFieldProps): ReactElement {
  function handleType(nextText: string) {
    onType(field.id, nextText)
  }

  return (
    <TextField
      entrance="none"
      kind={field.kind}
      invalid={isInvalid}
      label={field.label}
      placeholder={field.placeholder}
      value={typedText}
      onChangeText={handleType}
    />
  )
}

function ContactForm({ copy, tone }: CopyToneProps): ReactElement {
  const looks = useLooks(describeLooks)
  const [typedFields, setTypedFields] = useState<
    Readonly<Record<string, string>>
  >(function startFields() {
    return {}
  })
  const [typedMessage, setTypedMessage] = useState('')
  const [confirmation, setConfirmation] = useState<string | null>(null)
  const [wasRefused, setWasRefused] = useState(false)

  function rememberTyped(fieldId: string, nextText: string) {
    function keepTyped(current: Readonly<Record<string, string>>) {
      return { ...current, [fieldId]: nextText }
    }

    setTypedFields(keepTyped)
  }

  function rememberMessage(nextText: string) {
    setTypedMessage(nextText)
  }

  function submitContact() {
    const draft: MarketingContactDraft = {
      fields: typedFields,
      message: typedMessage,
    }
    const requiredIds = copy.fields.map(function readFieldId(field) {
      return field.id
    })
    const isComplete = isContactDraftComplete(draft, requiredIds)

    const hasUnusableEmail = copy.fields.some(function isUnusableEmail(field) {
      const typedText = typedFields[field.id] ?? ''

      return field.kind == 'email' && isContactEmailUsable(typedText) == false
    })

    if (isComplete == false || hasUnusableEmail) {
      setWasRefused(true)
      setConfirmation(pickContactProblem(copy.problem))
      return
    }

    setWasRefused(false)
    setConfirmation(copy.confirmation)
  }

  const shownFields = copy.fields.map(function showField(field) {
    const typedText = typedFields[field.id] ?? ''

    const isRefusedEmail =
      wasRefused &&
      field.kind == 'email' &&
      isContactEmailUsable(typedText) == false

    return (
      <ContactField
        isInvalid={isRefusedEmail}
        field={field}
        key={field.id}
        onType={rememberTyped}
        typedText={typedText}
      />
    )
  })

  return (
    <View style={[looks.shell, looks.form, pickShellLook(tone, looks)]}>
      <View style={looks.fieldGrid}>{shownFields}</View>

      <Text style={[looks.messageLabel, pickTextLook(tone, looks)]}>
        {copy.messageLabel}
      </Text>
      <Textarea
        entrance="none"
        placeholder={copy.messagePlaceholder}
        value={typedMessage}
        onChangeText={rememberMessage}
      />

      <View style={looks.submitRow}>
        <Button
          entrance="none"
          label={copy.submitLabel}
          variant={pickSubmitVariant(tone)}
          onPress={submitContact}
        />

        <ConfirmationLine line={confirmation} tone={tone} />
      </View>
    </View>
  )
}

function ContactLinks({ copy, tone }: ContactLinksProps): ReactElement {
  const looks = useLooks(describeLooks)
  const textLook = pickTextLook(tone, looks)
  const mutedLook = pickMutedLook(tone, looks)

  return (
    <View style={[looks.shell, looks.linksPanel, pickShellLook(tone, looks)]}>
      <Text style={[looks.linksTitle, textLook]}>{copy.linksTitle}</Text>

      {copy.links.map(function showLink(link) {
        function handleLinkPress() {
          copy.onLinkPress?.(link.id)
        }

        return (
          <View key={link.id} style={looks.linkRow}>
            <View style={looks.linkCopy}>
              <Text style={[looks.linkLabel, textLook]}>{link.label}</Text>
              <Text style={[looks.linkDetail, mutedLook]}>{link.detail}</Text>
            </View>

            <Button
              entrance="none"
              label={copy.linkAction}
              onPress={handleLinkPress}
              size="sm"
              variant="outline"
            />
          </View>
        )
      })}
    </View>
  )
}

function ContactItems({ cards, items, tone }: ContactItemsProps): ReactElement {
  const looks = useLooks(describeLooks)
  const arrangement = cards ? looks.iconCards : looks.iconRow
  const itemLook = cards ? looks.iconItemCard : looks.iconItem
  const textLook = pickTextLook(tone, looks)
  const mutedLook = pickMutedLook(tone, looks)

  return (
    <View style={[looks.shell, arrangement, pickShellLook(tone, looks)]}>
      {items.map(function showItem(item) {
        return (
          <View key={item.id} style={itemLook}>
            <ContactIcon glyph={item.glyph} tone={tone} />
            <Text style={[looks.iconTitle, textLook]}>{item.title}</Text>
            <Text style={[looks.iconDetail, mutedLook]}>{item.detail}</Text>
          </View>
        )
      })}
    </View>
  )
}

function ContactDetails({ copy, tone }: CopyToneProps): ReactElement {
  const looks = useLooks(describeLooks)
  const textLook = pickTextLook(tone, looks)
  const mutedLook = pickMutedLook(tone, looks)

  return (
    <View style={[looks.shell, looks.detailPanel, pickShellLook(tone, looks)]}>
      <View style={looks.detailRow}>
        <ContactIcon glyph="pin" tone={tone} />

        <View style={looks.detailCopy}>
          <Text style={[looks.detailTitle, textLook]}>{copy.officeTitle}</Text>
          <Text style={[looks.detailDetail, mutedLook]}>
            {copy.officeDetail}
          </Text>
        </View>
      </View>

      <View style={looks.detailRow}>
        <ContactIcon glyph="clock" tone={tone} />

        <View style={looks.detailCopy}>
          <Text style={[looks.detailTitle, textLook]}>{copy.hoursTitle}</Text>
          <Text style={[looks.detailDetail, mutedLook]}>
            {copy.hoursDetail}
          </Text>
        </View>
      </View>
    </View>
  )
}

function ContactTabs({ copy, map, tone }: ContactTabsProps): ReactElement {
  const looks = useLooks(describeLooks)
  const firstTab = copy.tabs[0]
  const isFirstTabMissing = firstTab == null

  if (isFirstTabMissing) {
    throw new Error('A tabbed contact section needs a tab')
  }

  const textLook = pickTextLook(tone, looks)
  const mutedLook = pickMutedLook(tone, looks)

  function showTrigger(tab: MarketingContactTab) {
    return (
      <TabsTrigger key={tab.id} value={tab.id}>
        {tab.label}
      </TabsTrigger>
    )
  }

  function showPanel(tab: MarketingContactTab, index: number) {
    const panelMap = readTabMap(index, map)

    return (
      <TabsContent key={tab.id} value={tab.id}>
        <View style={looks.tabBody}>
          <View style={looks.tabCopy}>
            <Text style={[looks.iconTitle, textLook]}>{tab.title}</Text>
            <Text style={[looks.iconDetail, mutedLook]}>{tab.detail}</Text>
          </View>

          <ContactMap
            caption={copy.mapCaption}
            kind={panelMap}
            label={copy.mapLabel}
          />
        </View>
      </TabsContent>
    )
  }

  return (
    <View style={[looks.shell, looks.tabsPanel, pickShellLook(tone, looks)]}>
      <Tabs defaultValue={firstTab.id}>
        <TabsList variant="line">{copy.tabs.map(showTrigger)}</TabsList>
        {copy.tabs.map(showPanel)}
      </Tabs>
    </View>
  )
}

function showContactBody(
  { copy, layout, map, tone }: BodyProps,
  looks: Looks,
): ReactElement {
  const innerTone = pickInnerTone(tone)

  switch (layout) {
    case 'simpleForm':
      return <ContactForm copy={copy} tone={innerTone} />

    case 'formWithMap':
      return (
        <View style={looks.twoColumn}>
          <View style={looks.column}>
            <ContactForm copy={copy} tone={innerTone} />
          </View>

          <View style={looks.column}>
            <ContactMap
              caption={copy.mapCaption}
              kind={map}
              label={copy.mapLabel}
            />
          </View>
        </View>
      )

    case 'formWithImage':
      return (
        <View style={looks.twoColumn}>
          <View style={looks.column}>
            <ContactForm copy={copy} tone={innerTone} />
          </View>

          <View style={looks.column}>
            <ContactImagePanel label={copy.imageLabel} />
          </View>
        </View>
      )

    case 'simpleLinks':
      return <ContactLinks copy={copy} tone={innerTone} />

    case 'map':
      return (
        <View style={looks.twoColumn}>
          <View style={looks.column}>
            <ContactMap
              caption={copy.mapCaption}
              kind={map}
              label={copy.mapLabel}
            />
          </View>

          <View style={looks.column}>
            <ContactDetails copy={copy} tone={innerTone} />
          </View>
        </View>
      )

    case 'simpleIcons':
      return <ContactItems cards={false} items={copy.items} tone={innerTone} />

    case 'iconsWithForm':
      return (
        <View style={looks.stack}>
          <ContactItems cards={false} items={copy.items} tone={innerTone} />
          <ContactForm copy={copy} tone={innerTone} />
        </View>
      )

    case 'iconsWithImage':
      return (
        <View style={looks.twoColumn}>
          <View style={looks.column}>
            <ContactItems cards={false} items={copy.items} tone={innerTone} />
          </View>

          <View style={looks.column}>
            <ContactImagePanel label={copy.imageLabel} />
          </View>
        </View>
      )

    case 'iconsWithMap':
      return (
        <View style={looks.twoColumn}>
          <View style={looks.column}>
            <ContactItems cards={false} items={copy.items} tone={innerTone} />
          </View>

          <View style={looks.column}>
            <ContactMap
              caption={copy.mapCaption}
              kind={map}
              label={copy.mapLabel}
            />
          </View>
        </View>
      )

    case 'iconCards':
      return <ContactItems cards={true} items={copy.items} tone={innerTone} />

    case 'centeredMap':
      return (
        <View style={looks.stackCenter}>
          <ContactMap
            caption={copy.mapCaption}
            kind={map}
            label={copy.mapLabel}
          />
          <ContactDetails copy={copy} tone={innerTone} />
        </View>
      )

    case 'featureTabsWithMap':
      return <ContactTabs copy={copy} map={map} tone={innerTone} />

    case 'vectorMap':
      return (
        <View style={looks.twoColumn}>
          <View style={looks.column}>
            <ContactMap
              caption={copy.mapCaption}
              kind={map}
              label={copy.mapLabel}
            />
          </View>

          <View style={looks.column}>
            <ContactDetails copy={copy} tone={innerTone} />
          </View>
        </View>
      )
  }
}

export function MarketingContactSection({
  align = 'start',
  copy,
  style,
  entrance = 'rise',
  framed: isFramed = true,
  layout,
  map = 'street',
  variant = 'default',
  onLinkPress,
}: MarketingContactSectionProps): ReactElement {
  const looks = useLooks(describeLooks)
  const content: ContactContent = { ...copy, onLinkPress }
  const body = showContactBody(
    { copy: content, layout, map, tone: variant },
    looks,
  )
  const sectionLooks: ViewStyle[] = [
    looks.section,
    pickSurfaceLook(variant, looks),
  ]

  if (isFramed == false) {
    sectionLooks.push(looks.unframed)
  }

  return (
    <Entrance preset={entrance} style={[sectionLooks, style]}>
      <View style={[looks.inner, pickAlignLook(align, looks)]}>
        <SectionHeading align={align} copy={copy} tone={variant} />
        {body}
      </View>
    </Entrance>
  )
}

const HEADING_MAX_WIDTH = 640
const SUPPORTING_LINE_HEIGHT = 24
const COPY_FLEX = 1
const DEFAULT_CONTACT_PROBLEM = 'Fill in every field with a working email.'
const ICON_PLATE_SIZE = 40
const ICON_ITEM_MIN_WIDTH = 160
const IMAGE_MIN_HEIGHT = 220
const IMAGE_BAND_HEIGHT = 64
const IMAGE_TILE_HEIGHT = 48
const IMAGE_SMALL_TILE_HEIGHT = 28
const COLUMN_MIN_WIDTH = 280
const GLYPH_SIZE = 20
const GLYPH_STROKE_WIDTH = 1.7
const GLYPH_VIEW_BOX = '0 0 24 24'
const MAP_WIDTH = 320
const MAP_HEIGHT = 180
const MAP_VIEW_BOX = '0 0 320 180'
const ROAD_WIDTH = 6
const NODE_RADIUS = 3
const PIN_CENTER_X = 160
const PIN_CENTER_Y = 54
const PIN_DOT_RADIUS = 3
const MAP_PIN_PATH =
  'M160 24c-8 0-14 6-14 14 0 11 14 28 14 28s14-17 14-28c0-8-6-14-14-14Z'

const MAP_ROADS: Readonly<Record<MarketingContactMap, readonly string[]>> = {
  grid: ['M0 60H320', 'M0 120H320', 'M80 0V180', 'M160 0V180', 'M240 0V180'],
  street: [
    'M0 36H320',
    'M0 108H320',
    'M0 162H320',
    'M72 0V180',
    'M232 0V180',
    'M-20 150L190 -20',
  ],
  vector: [
    'M0 130C70 70 120 150 190 80S280 40 320 70',
    'M0 40C60 90 140 20 210 110S280 150 320 120',
    'M50 180C90 120 170 160 230 90',
  ],
}

const MAP_NODES: Readonly<Record<MarketingContactMap, readonly MapNode[]>> = {
  grid: [],
  street: [
    { x: 40, y: 78 },
    { x: 264, y: 138 },
  ],
  vector: [
    { x: 48, y: 128 },
    { x: 108, y: 62 },
    { x: 244, y: 88 },
    { x: 288, y: 132 },
  ],
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    section: {
      width: '100%',
      alignSelf: 'stretch',
      padding: theme.dialogPadding,
      borderRadius: theme.radiusLarge,
      borderWidth: 1,
    },
    surfacePlain: {
      borderColor: theme.border,
      backgroundColor: theme.background,
    },
    surfaceSoft: {
      borderColor: theme.border,
      backgroundColor: theme.secondary,
    },
    surfaceBrand: {
      borderColor: theme.primary,
      backgroundColor: theme.primary,
    },
    inner: {
      width: '100%',
      gap: theme.dialogGap,
    },
    alignStart: {
      alignItems: 'stretch',
    },
    alignCenter: {
      alignItems: 'center',
    },
    heading: {
      width: '100%',
      maxWidth: HEADING_MAX_WIDTH,
      gap: theme.captionGap,
    },
    eyebrow: {
      fontSize: theme.labelSize,
      fontWeight: '600',
      letterSpacing: 1,
    },
    title: {
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
    },
    supporting: {
      fontSize: theme.bodySize,
      lineHeight: SUPPORTING_LINE_HEIGHT,
    },
    textPlain: {
      color: theme.foreground,
    },
    textSoft: {
      color: theme.foreground,
    },
    textBrand: {
      color: theme.primaryForeground,
    },
    mutedPlain: {
      color: theme.mutedForeground,
    },
    mutedSoft: {
      color: theme.mutedForeground,
    },
    mutedBrand: {
      color: theme.primarySoftForeground,
    },
    shell: {
      width: '100%',
      padding: theme.dialogPadding,
      borderRadius: theme.radiusMedium,
      borderWidth: 1,
      gap: theme.dialogGap,
    },
    unframed: {
      padding: 0,
      borderWidth: 0,
      borderRadius: 0,
    },
    // The plain section is already a card, so what sits in it draws no second one.
    shellFlat: {
      padding: 0,
      borderWidth: 0,
    },
    shellPlain: {
      borderColor: theme.border,
      backgroundColor: theme.card,
    },
    shellSoft: {
      borderColor: theme.border,
      backgroundColor: theme.background,
    },
    form: {
      gap: theme.dialogGap,
    },
    fieldGrid: {
      width: '100%',
      gap: theme.dialogGap,
    },
    messageLabel: {
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    submitRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.actionGap,
    },
    confirmation: {
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    linksPanel: {
      gap: theme.actionGap,
    },
    linksTitle: {
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    linkRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.actionGap,
      paddingVertical: theme.actionGap,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    linkCopy: {
      flexGrow: COPY_FLEX,
      flexShrink: COPY_FLEX,
      gap: theme.captionGap,
    },
    linkLabel: {
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    linkDetail: {
      fontSize: theme.labelSize,
    },
    iconPlate: {
      alignItems: 'center',
      justifyContent: 'center',
      width: ICON_PLATE_SIZE,
      height: ICON_PLATE_SIZE,
      borderRadius: theme.radiusMedium,
    },
    iconPlatePlain: {
      backgroundColor: theme.accent,
    },
    iconPlateSoft: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
    },
    iconPlateBrand: {
      backgroundColor: theme.primary,
    },
    iconRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.dialogGap,
    },
    iconCards: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
    iconItem: {
      flexGrow: COPY_FLEX,
      flexShrink: COPY_FLEX,
      minWidth: ICON_ITEM_MIN_WIDTH,
      gap: theme.captionGap,
    },
    iconItemCard: {
      flexGrow: COPY_FLEX,
      flexShrink: COPY_FLEX,
      minWidth: ICON_ITEM_MIN_WIDTH,
      padding: theme.buttonPaddingSmall,
      borderRadius: theme.radiusMedium,
      borderWidth: 1,
      borderColor: theme.border,
      gap: theme.captionGap,
    },
    iconTitle: {
      fontSize: theme.bodySize,
      fontWeight: '600',
    },
    iconDetail: {
      fontSize: theme.labelSize,
    },
    mapPanel: {
      gap: theme.captionGap,
    },
    mapFrame: {
      width: '100%',
      borderRadius: theme.radiusMedium,
      overflow: 'hidden',
    },
    mapLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    mapCaption: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    imageFrame: {
      minHeight: IMAGE_MIN_HEIGHT,
      justifyContent: 'flex-end',
      gap: theme.actionGap,
      backgroundColor: theme.secondary,
    },
    imageBand: {
      width: '70%',
      height: IMAGE_BAND_HEIGHT,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.border,
    },
    imageTile: {
      width: '45%',
      height: IMAGE_TILE_HEIGHT,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.input,
    },
    imageTileSmall: {
      width: '25%',
      height: IMAGE_SMALL_TILE_HEIGHT,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.border,
    },
    imageLabel: {
      color: theme.secondaryForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    detailPanel: {
      gap: theme.dialogGap,
    },
    detailRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.actionGap,
    },
    detailCopy: {
      flexGrow: COPY_FLEX,
      flexShrink: COPY_FLEX,
      gap: theme.captionGap,
    },
    detailTitle: {
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    detailDetail: {
      fontSize: theme.labelSize,
    },
    twoColumn: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.dialogGap,
    },
    column: {
      flexGrow: COPY_FLEX,
      flexShrink: COPY_FLEX,
      minWidth: COLUMN_MIN_WIDTH,
    },
    stack: {
      width: '100%',
      gap: theme.dialogGap,
    },
    stackCenter: {
      width: '100%',
      gap: theme.dialogGap,
    },
    tabsPanel: {
      gap: theme.actionGap,
    },
    tabBody: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.dialogGap,
    },
    tabCopy: {
      flexGrow: COPY_FLEX,
      flexShrink: COPY_FLEX,
      minWidth: COLUMN_MIN_WIDTH,
      gap: theme.captionGap,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

export function isContactDraftComplete(
  draft: MarketingContactDraft,
  requiredFieldIds: readonly string[],
): boolean {
  function isFieldFilled(fieldId: string) {
    const typedText = draft.fields[fieldId] ?? ''

    return typedText.trim() != ''
  }

  const hasEveryField = requiredFieldIds.every(isFieldFilled)
  const hasMessage = draft.message.trim() != ''

  return hasEveryField && hasMessage
}

export function pickContactProblem(givenSentence: string | undefined): string {
  if (givenSentence == undefined) {
    return DEFAULT_CONTACT_PROBLEM
  }

  return givenSentence
}

export function isContactEmailUsable(typedEmail: string): boolean {
  const address = typedEmail.trim()
  const addressParts = address.split('@')

  if (address.includes(' ') || addressParts.length != 2) {
    return false
  }

  const [mailbox, domain = ''] = addressParts
  const domainParts = domain.split('.')

  return (
    mailbox != '' &&
    domainParts.length > 1 &&
    domainParts.every(function isNamed(part) {
      return part != ''
    })
  )
}

function pickAlignLook(align: MarketingContactAlign, looks: Looks) {
  switch (align) {
    case 'start':
      return looks.alignStart

    case 'center':
      return looks.alignCenter
  }
}

function pickSurfaceLook(tone: MarketingContactVariant, looks: Looks) {
  switch (tone) {
    case 'default':
      return looks.surfacePlain

    case 'soft':
      return looks.surfaceSoft

    case 'brand':
      return looks.surfaceBrand
  }
}

function pickShellLook(tone: MarketingContactVariant, looks: Looks) {
  switch (tone) {
    case 'default':
      return looks.shellFlat

    case 'brand':
      return looks.shellPlain

    case 'soft':
      return looks.shellSoft
  }
}

function pickTextLook(tone: MarketingContactVariant, looks: Looks) {
  switch (tone) {
    case 'default':
      return looks.textPlain

    case 'soft':
      return looks.textSoft

    case 'brand':
      return looks.textBrand
  }
}

function pickMutedLook(tone: MarketingContactVariant, looks: Looks) {
  switch (tone) {
    case 'default':
      return looks.mutedPlain

    case 'soft':
      return looks.mutedSoft

    case 'brand':
      return looks.mutedBrand
  }
}

function pickIconPlateLook(tone: MarketingContactVariant, looks: Looks) {
  switch (tone) {
    case 'default':
      return looks.iconPlatePlain

    case 'soft':
      return looks.iconPlateSoft

    case 'brand':
      return looks.iconPlateBrand
  }
}

function pickIconColor(tone: MarketingContactVariant, theme: Theme): string {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return theme.primaryForeground
  }

  return theme.foreground
}

function pickSubmitVariant(tone: MarketingContactVariant): ButtonVariant {
  const isBrand = tone == 'brand'

  if (isBrand) {
    return 'outline'
  }

  return 'primary'
}

function pickInnerTone(tone: MarketingContactVariant): MarketingContactVariant {
  const isBrand = tone == 'brand'

  // The panels need their own card, because theme ink cannot be read on the brand surface.
  if (isBrand) {
    return 'soft'
  }

  return tone
}

function readTabMap(
  index: number,
  fallback: MarketingContactMap,
): MarketingContactMap {
  const isSecondTab = index == 1

  if (isSecondTab) {
    return 'vector'
  }

  return fallback
}

prepareLooks(describeLooks)
