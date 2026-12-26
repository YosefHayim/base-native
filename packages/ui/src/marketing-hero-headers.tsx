import type { ReactNode } from 'react'
import { useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'

import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { TextField } from './text-field'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

export type MarketingHeroHeaderVariant =
  | 'split-image-01'
  | 'split-image-02'
  | 'split-image-03'
  | 'split-image-04'
  | 'split-image-05'
  | 'split-image-06'
  | 'split-form-01'
  | 'split-form-02'
  | 'abstract-angles-01'
  | 'abstract-angles-02'
  | 'abstract-angles-03'
  | 'abstract-angles-04'
  | 'screen-mockup-01'
  | 'screen-mockup-02'
  | 'screen-mockup-03'
  | 'screen-mockup-04'
  | 'screen-mockup-05'
  | 'screen-mockup-06'
  | 'screen-mockup-07'
  | 'screen-mockup-08'
  | 'iphone-mockup-01'
  | 'iphone-mockup-02'
  | 'iphone-mockup-03'
  | 'iphone-mockup-04'
  | 'color-card-01'
  | 'color-card-02'
  | 'color-card-03'
  | 'color-card-04'
  | 'card-mockup-01'
  | 'card-mockup-02'
  | 'card-mockup-03'
  | 'card-mockup-04'
  | 'card-mockup-05'
  | 'card-mockup-06'
  | 'card-mockup-07'
  | 'card-mockup-08'
  | 'card-mockup-09'
  | 'card-mockup-10'
  | 'card-mockup-11'
  | 'simple-text-01'
  | 'simple-text-02'
  | 'geometric-shapes-01'
  | 'geometric-shapes-03'
  | 'geometric-shapes-04'

export type HeroHeaderFamily =
  | 'splitImage'
  | 'splitForm'
  | 'abstractAngles'
  | 'screenMockup'
  | 'iphoneMockup'
  | 'colorCard'
  | 'cardMockup'
  | 'simpleText'
  | 'geometricShapes'

export type HeroHeaderMotif =
  | 'none'
  | 'rings'
  | 'tiles'
  | 'wave'
  | 'dots'
  | 'arcs'
  | 'bars'
  | 'circles'
  | 'squares'
  | 'triangles'

export type HeroHeaderPlace = 'beside' | 'below' | 'inside'
export type HeroHeaderSide = 'left' | 'right'
export type HeroHeaderTone = 'neutral' | 'brand' | 'ink'

type HeroPhoneKind = 'chat' | 'stats' | 'gallery' | 'store'
type HeroScreenKind = 'dashboard' | 'list' | 'kanban' | 'chart'

export interface HeroHeaderContent {
  eyebrow: string
  title: string
  body: string
  primaryAction: string
  secondaryAction: string
  proofLabel: string
  fieldLabel: string
  fieldPlaceholder: string
  submitLabel: string
  artCaption: string
  artTitle: string
  artBody: string
  screenNav: readonly string[]
  cardTitles: readonly string[]
  metricLabels: readonly string[]
  metricValues: readonly string[]
  sentMessage?: string
  startOverLabel?: string
  showsProofDots?: boolean
}

export interface HeroHeaderSpec {
  cardCount: number
  family: HeroHeaderFamily
  index: number
  isCentered: boolean
  motif: HeroHeaderMotif
  place: HeroHeaderPlace
  showProof: boolean
  side: HeroHeaderSide
  tone: HeroHeaderTone
}

interface HeroHeaderPartProps {
  content: HeroHeaderContent
  spec: HeroHeaderSpec
}

interface HeroPalette {
  plate: string
  words: string
  shapes: string
  mainAction: string
  mainActionWords: string
}

interface HeroCopyProps extends HeroHeaderPartProps {
  isOnPlate: boolean
  onPrimaryPress: () => void
  onSecondaryPress: () => void
}

interface HeroFormPanelProps extends HeroHeaderPartProps {
  onSubmitEmail: (email: string) => void
}

interface HeroProofProps {
  dotColor: string
  label: string
  labelLook: StyleProp<TextStyle>
  showsDots: boolean
}

interface HeroPlateActionProps {
  label: string
  isMain: boolean
  onPress: () => void
  palette: HeroPalette
}

export interface MarketingHeroHeaderProps {
  content: HeroHeaderContent
  variant: MarketingHeroHeaderVariant
  entrance?: EntrancePreset
  onPrimaryPress?: () => void
  onSecondaryPress?: () => void
  onSubmitEmail?: (email: string) => void
  style?: StyleProp<ViewStyle>
}

function HeroProof({ dotColor, label, labelLook, showsDots }: HeroProofProps) {
  const looks = useLooks(describeLooks)
  let dots = null

  if (showsDots) {
    const dotLook = [looks.proofDot, { backgroundColor: dotColor }]

    dots = (
      <>
        <View style={dotLook} />
        <View style={[dotLook, looks.proofDotMiddle]} />
        <View style={[dotLook, looks.proofDotLast]} />
      </>
    )
  }

  return (
    <View style={looks.proof}>
      {dots}
      <Text style={[looks.proofLabel, labelLook]}>{label}</Text>
    </View>
  )
}

// A plain Button has the colour of the plate and would vanish on it.
function HeroPlateAction({
  label,
  isMain,
  onPress,
  palette,
}: HeroPlateActionProps) {
  const looks = useLooks(describeLooks)
  let plateColor = palette.plate
  let lineColor = palette.words
  let wordsColor = palette.words

  if (isMain) {
    plateColor = palette.mainAction
    lineColor = palette.mainAction
    wordsColor = palette.mainActionWords
  }

  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={6}
      onPress={onPress}
      style={[
        looks.plateAction,
        { backgroundColor: plateColor, borderColor: lineColor },
      ]}
    >
      <Text style={[looks.plateActionLabel, { color: wordsColor }]}>
        {label}
      </Text>
    </Pressable>
  )
}

function HeroCopy({
  content,
  isOnPlate,
  onPrimaryPress,
  onSecondaryPress,
  spec,
}: HeroCopyProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const palette = pickTonePalette(spec.tone, theme)
  const wordsLook = isOnPlate && { color: palette.words }
  const titleLook = [
    looks.title,
    spec.isCentered && looks.titleCentered,
    wordsLook,
  ]
  const bodyLook = [
    looks.body,
    spec.isCentered && looks.bodyCentered,
    wordsLook,
  ]
  const eyebrowLook = [
    looks.eyebrowPlate,
    spec.isCentered && looks.eyebrowPlateCentered,
    isOnPlate && [looks.eyebrowOutline, { borderColor: palette.words }],
  ]
  const actionsLook = pickActionsLook(spec.isCentered, looks)
  const viewport = useWindowDimensions()

  let titleSizeLook = looks.titleWide

  if (viewport.width < PHONE_WIDTH_LIMIT) {
    titleSizeLook = looks.titleNarrow
  }

  let dotColor = theme.primary
  let actions = (
    <>
      <Button
        entrance="none"
        label={content.primaryAction}
        onPress={onPrimaryPress}
        size="small"
      />
      <Button
        entrance="none"
        label={content.secondaryAction}
        onPress={onSecondaryPress}
        size="small"
        variant="secondary"
      />
    </>
  )

  if (isOnPlate) {
    dotColor = palette.shapes
    actions = (
      <>
        <HeroPlateAction
          isMain={true}
          label={content.primaryAction}
          onPress={onPrimaryPress}
          palette={palette}
        />
        <HeroPlateAction
          isMain={false}
          label={content.secondaryAction}
          onPress={onSecondaryPress}
          palette={palette}
        />
      </>
    )
  }

  return (
    <View
      style={[
        pickCopyLook(spec.isCentered, looks),
        pickPlaceLook(spec.place, looks),
      ]}
    >
      <View style={eyebrowLook}>
        <Text style={[looks.eyebrow, wordsLook]}>{content.eyebrow}</Text>
      </View>

      <Text style={[titleLook, titleSizeLook]}>{content.title}</Text>
      <Text style={bodyLook}>{content.body}</Text>

      <View style={actionsLook}>{actions}</View>

      {spec.showProof ? (
        <HeroProof
          dotColor={dotColor}
          label={content.proofLabel}
          labelLook={wordsLook}
          showsDots={content.showsProofDots ?? true}
        />
      ) : null}
    </View>
  )
}

function HeroImagePanel({ content, spec }: HeroHeaderPartProps) {
  const looks = useLooks(describeLooks)
  const panelLook = pickImagePanelLook(spec.index, looks)
  const theme = useTheme()
  const palette = pickTonePalette(spec.tone, theme)
  const plateLook = { backgroundColor: palette.plate }
  const shapeLook = { backgroundColor: palette.shapes }
  const isSplit = spec.index == 5
  const hasOverlay = spec.index == 4 || spec.index == 6

  return (
    <View style={[panelLook, plateLook]}>
      <View style={[looks.imageSky, shapeLook]} />
      <View style={[looks.imageHill, shapeLook]} />
      <View style={[looks.imageSun, shapeLook]} />

      {isSplit ? <View style={[looks.imageSplit, shapeLook]} /> : null}

      {hasOverlay ? (
        <View style={looks.imageQuote}>
          <Text style={looks.imageQuoteLabel}>{content.artCaption}</Text>
          <Text style={looks.imageQuoteText}>{content.artTitle}</Text>
        </View>
      ) : null}

      {hasOverlay ? null : (
        <View
          style={[
            looks.imageCaption,
            isSplit && looks.imageCaptionInRow,
            plateLook,
          ]}
        >
          <Text style={{ color: palette.words }}>{content.artCaption}</Text>
        </View>
      )}
    </View>
  )
}

function HeroFormPanel({ content, onSubmitEmail, spec }: HeroFormPanelProps) {
  const looks = useLooks(describeLooks)
  const [email, setEmail] = useState('')
  const [isSent, setIsSent] = useState(false)
  const [isEmailMissing, setIsEmailMissing] = useState(false)
  const [formHeight, setFormHeight] = useState(0)

  function rememberFormHeight(event: LayoutChangeEvent) {
    setFormHeight(event.nativeEvent.layout.height)
  }

  function startOver() {
    setEmail('')
    setIsSent(false)
  }

  function handleType(typedEmail: string) {
    setEmail(typedEmail)
    setIsEmailMissing(false)
  }

  function handleSubmit() {
    if (canSubmitHeroEmail(email) == false) {
      setIsEmailMissing(true)
      return
    }

    setIsSent(true)
    onSubmitEmail(email)
  }

  const sentHeight = { minHeight: formHeight }
  const sentMessage = content.sentMessage ?? content.proofLabel

  let startOverButton = null

  if (content.startOverLabel != null) {
    startOverButton = (
      <Button
        entrance="none"
        label={content.startOverLabel}
        onPress={startOver}
        size="small"
        variant="outline"
      />
    )
  }

  return (
    <View style={pickFormPanelLook(spec.index, looks)}>
      <View style={looks.formHead}>
        <Text style={looks.formTitle}>{content.artTitle}</Text>
        <Text style={looks.formBody}>{content.artBody}</Text>
      </View>

      {isSent ? (
        <View style={[looks.formDone, sentHeight]}>
          <Text style={looks.formSent}>{sentMessage}</Text>
          {startOverButton}
        </View>
      ) : (
        <View onLayout={rememberFormHeight} style={looks.formFields}>
          <TextField
            entrance="none"
            fieldKind="email"
            isInvalid={isEmailMissing}
            label={content.fieldLabel}
            onType={handleType}
            placeholder={content.fieldPlaceholder}
            typedText={email}
          />
          <Button
            entrance="none"
            label={content.submitLabel}
            onPress={handleSubmit}
            size="small"
          />
        </View>
      )}
    </View>
  )
}

function HeroAnglesPanel({ content, spec }: HeroHeaderPartProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const palette = pickTonePalette(spec.tone, theme)
  const wordsLook = { color: palette.words }
  const shapeLook = pickAngleShapeLook(spec.tone, looks)

  return (
    <View style={[looks.angleField, { backgroundColor: palette.plate }]}>
      <View style={[pickAngleOneLook(spec.index, looks), shapeLook]} />
      <View style={[pickAngleTwoLook(spec.index, looks), shapeLook]} />
      <View style={[looks.angleThree, shapeLook]} />

      <View style={looks.angleCopy}>
        <Text style={wordsLook}>{content.artTitle}</Text>
        <Text style={wordsLook}>{content.artCaption}</Text>
      </View>
    </View>
  )
}

function showScreenContent(
  kind: HeroScreenKind,
  content: HeroHeaderContent,
  looks: Looks,
) {
  if (kind == 'dashboard') {
    return (
      <View style={looks.screenRows}>
        <View style={looks.screenMetricRow}>
          <View style={looks.screenMetric}>
            <Text style={looks.screenMetricValue}>
              {readAt(content.metricValues, 0)}
            </Text>
            <Text style={looks.screenMetricLabel}>
              {readAt(content.metricLabels, 0)}
            </Text>
          </View>
          <View style={looks.screenMetric}>
            <Text style={looks.screenMetricValue}>
              {readAt(content.metricValues, 1)}
            </Text>
            <Text style={looks.screenMetricLabel}>
              {readAt(content.metricLabels, 1)}
            </Text>
          </View>
        </View>

        <View style={looks.screenBars}>
          <View style={looks.screenBarItem} />
          <View style={looks.screenBarTall} />
          <View style={looks.screenBarMid} />
          <View style={looks.screenBarItem} />
          <View style={looks.screenBarTall} />
        </View>

        <View style={looks.screenLine} />
        <View style={looks.screenLineShort} />
      </View>
    )
  }

  if (kind == 'list') {
    return (
      <View style={looks.screenList}>
        <View style={looks.screenListItem}>
          <View style={looks.screenListSquare} />
          <Text style={looks.screenListLabel}>
            {readAt(content.cardTitles, 0)}
          </Text>
        </View>
        <View style={looks.screenListItem}>
          <View style={looks.screenListSquareAlt} />
          <Text style={looks.screenListLabel}>
            {readAt(content.cardTitles, 1)}
          </Text>
        </View>
        <View style={looks.screenListItem}>
          <View style={looks.screenListSquare} />
          <Text style={looks.screenListLabel}>
            {readAt(content.cardTitles, 2)}
          </Text>
        </View>
      </View>
    )
  }

  if (kind == 'kanban') {
    return (
      <View style={looks.screenColumns}>
        <View style={looks.screenColumn}>
          <Text style={looks.screenColumnTitle}>
            {readAt(content.cardTitles, 0)}
          </Text>
          <View style={looks.screenColumnCard} />
          <View style={looks.screenColumnCardShort} />
        </View>
        <View style={looks.screenColumn}>
          <Text style={looks.screenColumnTitle}>
            {readAt(content.cardTitles, 1)}
          </Text>
          <View style={looks.screenColumnCardShort} />
          <View style={looks.screenColumnCard} />
        </View>
        <View style={looks.screenColumn}>
          <Text style={looks.screenColumnTitle}>
            {readAt(content.cardTitles, 2)}
          </Text>
          <View style={looks.screenColumnCard} />
        </View>
      </View>
    )
  }

  return (
    <View style={looks.screenRows}>
      <View style={looks.screenBars}>
        <View style={looks.screenBarMid} />
        <View style={looks.screenBarTall} />
        <View style={looks.screenBarItem} />
        <View style={looks.screenBarTall} />
        <View style={looks.screenBarMid} />
        <View style={looks.screenBarItem} />
      </View>
      <Text style={looks.screenChartLabel}>{content.artTitle}</Text>
      <Text style={looks.screenLineLabel}>{content.artCaption}</Text>
    </View>
  )
}

function HeroScreenPanel({ content, spec }: HeroHeaderPartProps) {
  const looks = useLooks(describeLooks)
  const kind = readScreenKind(spec.index)
  const hasChip = spec.index % 2 == 0

  return (
    <View style={[looks.screenShell, pickPlaceLook(spec.place, looks)]}>
      <View style={looks.screenBar}>
        <View style={looks.screenDot} />
        <View style={looks.screenDotAlt} />
        <View style={looks.screenDot} />
        <Text style={looks.screenNav}>{readAt(content.screenNav, 0)}</Text>
        <Text style={looks.screenNavAlt}>{readAt(content.screenNav, 1)}</Text>
        <Text style={looks.screenNavAlt}>{readAt(content.screenNav, 2)}</Text>
      </View>

      <View style={looks.screenBody}>
        {showScreenContent(kind, content, looks)}
      </View>

      {hasChip ? (
        <View style={looks.screenChip}>
          <Text style={looks.screenChipLabel}>{content.proofLabel}</Text>
        </View>
      ) : null}
    </View>
  )
}

function showPhoneContent(
  kind: HeroPhoneKind,
  content: HeroHeaderContent,
  looks: Looks,
) {
  if (kind == 'chat') {
    return (
      <View style={looks.phoneChat}>
        <View style={looks.phoneBubble}>
          <Text style={looks.phoneBubbleLabel}>
            {readAt(content.cardTitles, 0)}
          </Text>
        </View>
        <View style={looks.phoneBubbleAlt}>
          <Text style={looks.phoneBubbleLabelAlt}>
            {readAt(content.cardTitles, 1)}
          </Text>
        </View>
      </View>
    )
  }

  if (kind == 'stats') {
    return (
      <View style={looks.phoneTiles}>
        <View style={looks.phoneTile}>
          <Text style={looks.phoneTileValue}>
            {readAt(content.metricValues, 0)}
          </Text>
          <Text style={looks.phoneTileLabel}>
            {readAt(content.metricLabels, 0)}
          </Text>
        </View>
        <View style={looks.phoneTileAlt}>
          <Text style={[looks.phoneTileValue, looks.phoneTileValueAlt]}>
            {readAt(content.metricValues, 1)}
          </Text>
          <Text style={looks.phoneTileLabelAlt}>
            {readAt(content.metricLabels, 1)}
          </Text>
        </View>
      </View>
    )
  }

  if (kind == 'gallery') {
    return (
      <View style={looks.phoneGallery}>
        <View style={looks.phoneGalleryTile} />
        <View style={looks.phoneGalleryTileAlt} />
        <View style={looks.phoneGalleryTileWide} />
      </View>
    )
  }

  return (
    <View style={looks.phoneStore}>
      <Text style={looks.phoneHeading}>{content.artTitle}</Text>
      <View style={looks.phoneRow}>
        <View style={looks.phoneRowThumb} />
        <Text style={looks.phoneRowLabel}>{readAt(content.cardTitles, 0)}</Text>
      </View>
      <View style={looks.phoneRow}>
        <View style={looks.phoneRowThumbAlt} />
        <Text style={looks.phoneRowLabel}>{readAt(content.cardTitles, 1)}</Text>
      </View>
    </View>
  )
}

function HeroPhonePanel({ content, spec }: HeroHeaderPartProps) {
  const looks = useLooks(describeLooks)
  const kind = readPhoneKind(spec.index)
  const theme = useTheme()
  const palette = pickTonePalette(spec.tone, theme)
  const shapeLook = { backgroundColor: palette.words }

  return (
    <View style={[looks.phoneFrame, { backgroundColor: palette.plate }]}>
      <View style={[looks.phoneNotch, shapeLook]} />
      <Text style={[looks.phoneStatus, { color: palette.words }]}>
        {content.artCaption}
      </Text>
      <View style={looks.phoneScreen}>
        {showPhoneContent(kind, content, looks)}
      </View>
      <View style={[looks.phoneHome, shapeLook]} />
    </View>
  )
}

function HeroCardsPanel({ content, spec }: HeroHeaderPartProps) {
  const looks = useLooks(describeLooks)
  const panelLook = pickCardsPanelLook(spec.index, looks)
  const shownIndices = HERO_CARD_INDICES.slice(0, spec.cardCount)

  function showCard(index: number) {
    return (
      <View key={index} style={pickCardLook(spec.index, index, looks)}>
        <Text style={looks.cardTitle}>{readAt(content.cardTitles, index)}</Text>
        <Text style={looks.cardValue}>
          {readAt(content.metricValues, index)}
        </Text>
        <View style={looks.cardBars}>
          <View style={looks.cardBar} />
          <View style={looks.cardBarTall} />
          <View style={looks.cardBarMid} />
        </View>
      </View>
    )
  }

  return (
    <View style={[panelLook, pickPlaceLook(spec.place, looks)]}>
      {shownIndices.map(showCard)}
    </View>
  )
}

function HeroMotif({ content, spec }: HeroHeaderPartProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const palette = pickTonePalette(spec.tone, theme)
  const lineLook = { backgroundColor: palette.shapes }

  return (
    <View style={looks.colorMotif}>
      <View style={[looks.colorMotifRing, { borderColor: palette.shapes }]} />
      <View style={[looks.colorMotifLine, lineLook]} />
      <View style={[looks.colorMotifLineShort, lineLook]} />
      <Text style={{ color: palette.words }}>{content.artCaption}</Text>
    </View>
  )
}

function HeroShapesPanel({ content, spec }: HeroHeaderPartProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const palette = pickTonePalette(spec.tone, theme)
  const colorLook = { backgroundColor: palette.shapes }

  return (
    <View style={[looks.shapesPanel, { backgroundColor: palette.plate }]}>
      <View style={[pickShapeLook(spec.motif, 0, looks), colorLook]} />
      <View style={[pickShapeLook(spec.motif, 1, looks), colorLook]} />
      <View style={[pickShapeLook(spec.motif, 2, looks), colorLook]} />
      <Text style={[looks.shapeCaption, { color: palette.words }]}>
        {content.artCaption}
      </Text>
    </View>
  )
}

function HeroArtwork({ content, onSubmitEmail, spec }: HeroFormPanelProps) {
  const partProps = { content, spec }

  switch (spec.family) {
    case 'splitImage':
      return <HeroImagePanel {...partProps} />
    case 'splitForm':
      return <HeroFormPanel {...partProps} onSubmitEmail={onSubmitEmail} />
    case 'abstractAngles':
      return <HeroAnglesPanel {...partProps} />
    case 'screenMockup':
      return <HeroScreenPanel {...partProps} />
    case 'iphoneMockup':
      return <HeroPhonePanel {...partProps} />
    case 'cardMockup':
      return <HeroCardsPanel {...partProps} />
    case 'colorCard':
      return <HeroMotif {...partProps} />
    case 'geometricShapes':
      return <HeroShapesPanel {...partProps} />
    case 'simpleText':
      return null
  }
}

export function MarketingHeroHeader({
  content,
  entrance = 'rise',
  onPrimaryPress,
  onSecondaryPress,
  onSubmitEmail,
  style,
  variant,
}: MarketingHeroHeaderProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const spec = readHeroHeaderSpec(variant)
  const rootLook = style == null ? looks.root : [looks.root, style]

  function handlePrimaryPress() {
    onPrimaryPress?.()
  }

  function handleSecondaryPress() {
    onSecondaryPress?.()
  }

  function handleSubmitEmail(email: string) {
    onSubmitEmail?.(email)
  }

  const isCopyOnPlate =
    spec.family == 'colorCard' || spec.family == 'abstractAngles'
  const copy = (
    <HeroCopy
      content={content}
      onPrimaryPress={handlePrimaryPress}
      onSecondaryPress={handleSecondaryPress}
      isOnPlate={isCopyOnPlate}
      spec={spec}
    />
  )
  const art = (
    <HeroArtwork
      content={content}
      onSubmitEmail={handleSubmitEmail}
      spec={spec}
    />
  )

  function showComposedBody() {
    switch (spec.family) {
      case 'splitForm':
        return showRowBody({ copy, art, alignLook: looks.rowTopAligned }, looks)

      case 'splitImage':
      case 'iphoneMockup':
      case 'geometricShapes':
        return showRowBody({ copy, art }, looks)

      case 'screenMockup':
      case 'cardMockup':
        if (spec.place == 'below') {
          return (
            <View style={looks.column}>
              {copy}
              {art}
            </View>
          )
        }

        return showRowBody({ copy, art }, looks)

      case 'abstractAngles': {
        const hasArtWords = content.artTitle != '' || content.artCaption != ''
        const wrapLook = [
          looks.angleWrap,
          (spec.index == 2 || spec.index == 4) && looks.angleWrapAlt,
          hasArtWords && looks.angleWrapWithArtWords,
        ]

        return (
          <View style={wrapLook}>
            {art}
            <View style={looks.angleCopySlot}>{copy}</View>
          </View>
        )
      }

      case 'colorCard': {
        const cardLook = pickColorCardLook(spec.index, looks)
        const palette = pickTonePalette(spec.tone, theme)

        return (
          <View style={[cardLook, { backgroundColor: palette.plate }]}>
            <View
              style={[
                looks.colorInner,
                spec.index != 2 && looks.colorInnerStacked,
              ]}
            >
              {copy}
            </View>
            {art}
          </View>
        )
      }

      case 'simpleText':
        return (
          <View style={pickSimplePanelLook(spec.index, looks)}>
            {copy}
            <View style={looks.simpleDivider} />
          </View>
        )
    }
  }

  return (
    <Entrance preset={entrance} style={rootLook}>
      {showComposedBody()}
    </Entrance>
  )
}

const MIDDLE_TINT_OPACITY = 0.5
const LIGHT_TINT_OPACITY = 0.25
const FAINT_SHAPE_OPACITY = 0.1
const LINE_WIDTH = 1
const PHONE_WIDTH_LIMIT = 700

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    root: {
      width: '100%',
      alignSelf: 'stretch',
      gap: theme.dialogGap,
    },
    row: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.dialogPadding,
    },
    column: {
      width: '100%',
      flexDirection: 'column',
      gap: theme.dialogGap,
    },
    copy: {
      flexGrow: 1,
      flexBasis: 260,
      gap: theme.actionGap,
    },
    copyCentered: {
      alignItems: 'center',
    },
    // In a column the widths above would become fixed heights and leave a gap.
    stackedPart: {
      flexGrow: 0,
      flexBasis: 'auto',
    },
    title: {
      color: theme.foreground,
      fontSize: theme.pageTitleSize,
      fontWeight: '700',
      lineHeight: 38,
    },
    titleCentered: {
      textAlign: 'center',
    },
    body: {
      color: theme.mutedForeground,
      fontSize: theme.bodySize,
      lineHeight: 24,
    },
    bodyCentered: {
      textAlign: 'center',
    },
    eyebrowPlate: {
      alignSelf: 'flex-start',
      paddingHorizontal: theme.buttonPaddingSmall,
      paddingVertical: theme.switchInset,
      borderRadius: theme.controlHeightExtraSmall,
      backgroundColor: theme.secondary,
    },
    eyebrowPlateCentered: {
      alignSelf: 'center',
    },
    eyebrowOutline: {
      borderWidth: LINE_WIDTH,
      backgroundColor: theme.transparent,
    },
    plateAction: {
      height: theme.controlHeightSmall,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.buttonPaddingSmall,
      borderWidth: LINE_WIDTH,
      borderRadius: theme.radiusMedium,
    },
    plateActionLabel: {
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    eyebrow: {
      color: theme.secondaryForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
      marginTop: theme.actionGap,
    },
    actionsCentered: {
      justifyContent: 'center',
    },
    proof: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.captionGap,
      marginTop: theme.actionGap,
    },
    proofDot: {
      width: theme.switchThumbSmall,
      height: theme.switchThumbSmall,
      borderRadius: theme.switchThumbSmall,
    },
    proofDotMiddle: {
      marginLeft: -theme.actionGap,
      opacity: MIDDLE_TINT_OPACITY,
    },
    proofDotLast: {
      marginLeft: -theme.actionGap,
      opacity: LIGHT_TINT_OPACITY,
    },
    proofLabel: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    artPanel: {
      flexGrow: 1,
      flexBasis: 260,
      minHeight: 240,
      padding: theme.dialogPadding,
      borderRadius: theme.radiusLarge,
      overflow: 'hidden',
      justifyContent: 'flex-end',
    },
    angleShapeNeutral: {
      backgroundColor: theme.primary,
      opacity: FAINT_SHAPE_OPACITY,
    },
    // Solid, so the words stay easy to read where two shapes overlap.
    angleShapeBrand: {
      backgroundColor: theme.primaryPanel,
    },
    angleShapeInk: {
      backgroundColor: theme.background,
      opacity: FAINT_SHAPE_OPACITY,
    },
    imageTall: {
      minHeight: 320,
    },
    imageWide: {
      minHeight: 200,
    },
    imageRound: {
      minHeight: 260,
      borderRadius: 96,
    },
    imageOffset: {
      minHeight: 280,
      marginTop: theme.buttonPaddingLarge,
    },
    imageSplitPanel: {
      minHeight: 260,
      flexDirection: 'row',
      alignItems: 'flex-end',
    },
    imageShort: {
      minHeight: 220,
      marginBottom: theme.buttonPaddingLarge,
    },
    imageSky: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: '58%',
      opacity: 0.12,
    },
    imageHill: {
      position: 'absolute',
      width: 220,
      height: 140,
      borderRadius: 110,
      right: -50,
      bottom: 30,
      opacity: LIGHT_TINT_OPACITY,
    },
    imageSun: {
      position: 'absolute',
      width: 56,
      height: 56,
      borderRadius: 28,
      top: 28,
      right: 32,
    },
    imageSplit: {
      position: 'absolute',
      top: 0,
      left: '52%',
      bottom: 0,
      width: LINE_WIDTH,
      opacity: LIGHT_TINT_OPACITY,
    },
    imageQuote: {
      alignSelf: 'flex-start',
      maxWidth: 220,
      gap: theme.captionGap,
      padding: theme.buttonPaddingSmall,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.card,
    },
    imageQuoteLabel: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    imageQuoteText: {
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    imageCaption: {
      alignSelf: 'flex-start',
      marginTop: theme.actionGap,
      paddingHorizontal: theme.actionGap,
      paddingVertical: theme.switchInset,
      borderRadius: theme.radiusMedium,
    },
    // The split panel is a row, so its caption is held at the bottom, clear of the sun.
    imageCaptionInRow: {
      alignSelf: 'flex-end',
    },
    formPanel: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 240,
      gap: theme.actionGap,
      padding: theme.dialogPadding,
      borderRadius: theme.radiusLarge,
      borderWidth: LINE_WIDTH,
      borderColor: theme.border,
      backgroundColor: theme.card,
    },
    formPanelAlt: {
      backgroundColor: theme.secondary,
      borderColor: theme.transparent,
    },
    formHead: {
      gap: theme.captionGap,
    },
    formTitle: {
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    formBody: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      lineHeight: 20,
    },
    formFields: {
      gap: theme.actionGap,
      marginTop: theme.actionGap,
    },
    rowTopAligned: {
      alignItems: 'flex-start',
    },
    titleWide: {
      fontSize: 36,
      lineHeight: 44,
    },
    titleNarrow: {
      fontSize: 30,
      lineHeight: 38,
    },
    formDone: {
      alignItems: 'flex-start',
      gap: theme.actionGap,
    },
    formSent: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
      marginTop: theme.dialogGap,
    },
    angleWrap: {
      position: 'relative',
      width: '100%',
      minHeight: 300,
      padding: theme.dialogPadding,
      borderRadius: theme.radiusLarge,
      overflow: 'hidden',
      justifyContent: 'center',
    },
    // Room under the copy for the art's two lines, so they never meet the buttons.
    angleWrapWithArtWords: {
      paddingBottom: theme.dialogPadding * 2 + theme.controlHeight,
    },
    angleWrapAlt: {
      alignItems: 'flex-end',
    },
    // A row, so the copy's basis stays a width and the slot grows with the text.
    angleCopySlot: {
      flexDirection: 'row',
      position: 'relative',
      zIndex: 1,
      width: '72%',
      minWidth: 260,
      maxWidth: '100%',
    },
    angleField: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      overflow: 'hidden',
    },
    angleBand: {
      position: 'absolute',
      width: 320,
      height: 160,
      top: -40,
      right: -60,
      borderRadius: theme.radiusLarge,
      transform: [{ rotate: '-18deg' }],
    },
    angleBandAlt: {
      position: 'absolute',
      width: 280,
      height: 140,
      bottom: -30,
      left: -50,
      borderRadius: theme.radiusLarge,
      transform: [{ rotate: '14deg' }],
    },
    angleOne: {
      position: 'absolute',
      width: 240,
      height: 200,
      top: 40,
      right: 20,
      borderRadius: theme.radiusLarge,
      transform: [{ rotate: '12deg' }],
    },
    angleTwo: {
      position: 'absolute',
      width: 260,
      height: 180,
      bottom: 30,
      right: 80,
      borderRadius: theme.radiusLarge,
      transform: [{ rotate: '-24deg' }],
    },
    angleThree: {
      position: 'absolute',
      width: 120,
      height: 220,
      bottom: -40,
      left: 90,
      borderRadius: theme.radiusLarge,
      transform: [{ rotate: '34deg' }],
    },
    angleCopy: {
      position: 'absolute',
      left: theme.dialogPadding,
      bottom: theme.dialogPadding,
      gap: theme.captionGap,
    },
    screenShell: {
      position: 'relative',
      flexGrow: 1,
      flexBasis: 360,
      minHeight: 240,
      borderRadius: theme.radiusLarge,
      borderWidth: LINE_WIDTH,
      borderColor: theme.border,
      backgroundColor: theme.card,
      overflow: 'hidden',
    },
    screenBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.captionGap,
      paddingHorizontal: theme.buttonPaddingSmall,
      paddingVertical: theme.actionGap,
      borderBottomWidth: LINE_WIDTH,
      borderBottomColor: theme.border,
    },
    screenDot: {
      width: theme.switchThumbSmall,
      height: theme.switchThumbSmall,
      borderRadius: theme.switchThumbSmall,
      backgroundColor: theme.border,
    },
    screenDotAlt: {
      width: theme.switchThumbSmall,
      height: theme.switchThumbSmall,
      borderRadius: theme.switchThumbSmall,
      backgroundColor: theme.primary,
    },
    screenNav: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
      marginLeft: theme.actionGap,
    },
    screenNavAlt: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    screenBody: {
      padding: theme.buttonPaddingSmall,
    },
    screenRows: {
      gap: theme.actionGap,
    },
    screenMetricRow: {
      flexDirection: 'row',
      gap: theme.actionGap,
    },
    screenMetric: {
      flex: 1,
      gap: theme.captionGap,
      padding: theme.actionGap,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    screenMetricValue: {
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: '700',
    },
    screenMetricLabel: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    screenBars: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: theme.actionGap,
      height: 72,
      paddingHorizontal: theme.actionGap,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    screenBarItem: {
      flex: 1,
      height: 24,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.primary,
      opacity: LIGHT_TINT_OPACITY,
    },
    screenBarTall: {
      flex: 1,
      height: 52,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.primary,
    },
    screenBarMid: {
      flex: 1,
      height: 38,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.primary,
      opacity: MIDDLE_TINT_OPACITY,
    },
    screenLine: {
      height: theme.actionGap,
      borderRadius: theme.actionGap,
      backgroundColor: theme.secondary,
    },
    screenLineShort: {
      width: '58%',
      height: theme.actionGap,
      borderRadius: theme.actionGap,
      backgroundColor: theme.secondary,
    },
    screenList: {
      gap: theme.actionGap,
    },
    screenListItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
      padding: theme.actionGap,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    screenListSquare: {
      width: theme.controlHeightSmall,
      height: theme.controlHeightSmall,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.primary,
    },
    screenListSquareAlt: {
      width: theme.controlHeightSmall,
      height: theme.controlHeightSmall,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.primary,
      opacity: MIDDLE_TINT_OPACITY,
    },
    screenListLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    screenColumns: {
      flexDirection: 'row',
      gap: theme.actionGap,
    },
    screenColumn: {
      flex: 1,
      gap: theme.captionGap,
      padding: theme.actionGap,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    screenColumnTitle: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    screenColumnCard: {
      height: 44,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.card,
    },
    screenColumnCardShort: {
      height: 28,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.card,
    },
    screenChartLabel: {
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    screenLineLabel: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    screenChip: {
      position: 'absolute',
      right: theme.actionGap,
      bottom: theme.actionGap,
      paddingHorizontal: theme.buttonPaddingSmall,
      paddingVertical: theme.actionGap,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.primary,
    },
    screenChipLabel: {
      color: theme.primaryForeground,
      fontSize: theme.labelSize,
    },
    phoneFrame: {
      flexGrow: 0,
      alignSelf: 'center',
      width: 220,
      minHeight: 300,
      paddingHorizontal: theme.actionGap,
      paddingTop: theme.actionGap,
      borderRadius: 32,
      borderWidth: theme.switchInset + 2,
      borderColor: theme.border,
    },
    phoneNotch: {
      alignSelf: 'center',
      width: 64,
      height: theme.actionGap,
      borderRadius: theme.actionGap,
    },
    phoneStatus: {
      fontSize: theme.labelSize,
      textAlign: 'center',
      marginTop: theme.captionGap,
    },
    phoneScreen: {
      flexGrow: 1,
      marginTop: theme.actionGap,
      padding: theme.actionGap,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.background,
    },
    phoneHome: {
      alignSelf: 'center',
      width: 72,
      height: theme.switchInset * 2,
      borderRadius: theme.switchInset,
      marginTop: theme.actionGap,
      marginBottom: theme.actionGap,
    },
    phoneChat: {
      gap: theme.actionGap,
    },
    phoneBubble: {
      alignSelf: 'flex-start',
      maxWidth: '84%',
      padding: theme.actionGap,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    phoneBubbleAlt: {
      alignSelf: 'flex-end',
      maxWidth: '84%',
      padding: theme.actionGap,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.primary,
    },
    phoneBubbleLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    phoneBubbleLabelAlt: {
      color: theme.primaryForeground,
      fontSize: theme.labelSize,
    },
    phoneTiles: {
      flexDirection: 'row',
      gap: theme.actionGap,
    },
    phoneTile: {
      flex: 1,
      gap: theme.captionGap,
      padding: theme.actionGap,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    phoneTileAlt: {
      flex: 1,
      gap: theme.captionGap,
      padding: theme.actionGap,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.primary,
    },
    phoneTileValue: {
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: '700',
    },
    phoneTileValueAlt: {
      color: theme.primaryForeground,
    },
    phoneTileLabel: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    phoneTileLabelAlt: {
      color: theme.primaryForeground,
      fontSize: theme.labelSize,
    },
    phoneGallery: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
    },
    phoneGalleryTile: {
      width: '46%',
      height: 88,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.primary,
    },
    phoneGalleryTileAlt: {
      width: '46%',
      height: 88,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.primary,
      opacity: MIDDLE_TINT_OPACITY,
    },
    phoneGalleryTileWide: {
      width: '100%',
      height: 48,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.primary,
      opacity: LIGHT_TINT_OPACITY,
    },
    phoneStore: {
      gap: theme.actionGap,
    },
    phoneHeading: {
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    phoneRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
      padding: theme.actionGap,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    phoneRowThumb: {
      width: theme.controlHeightSmall,
      height: theme.controlHeightSmall,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.primary,
    },
    phoneRowThumbAlt: {
      width: theme.controlHeightSmall,
      height: theme.controlHeightSmall,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.primary,
      opacity: MIDDLE_TINT_OPACITY,
    },
    phoneRowLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    cardsPanel: {
      flexGrow: 1,
      flexBasis: 280,
      gap: theme.actionGap,
    },
    cardsStack: {
      justifyContent: 'center',
    },
    cardsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    cardsFan: {
      justifyContent: 'center',
      transform: [{ rotate: '-3deg' }],
    },
    cardsRail: {
      flexDirection: 'row',
      alignItems: 'center',
      overflow: 'hidden',
    },
    card: {
      flexGrow: 1,
      flexBasis: 120,
      gap: theme.captionGap,
      padding: theme.buttonPaddingSmall,
      borderRadius: theme.radiusMedium,
      borderWidth: LINE_WIDTH,
      borderColor: theme.border,
      backgroundColor: theme.card,
    },
    cardLead: {
      backgroundColor: theme.secondary,
      borderColor: theme.primaryInk,
    },
    cardTitle: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    cardValue: {
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: '700',
    },
    cardBars: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: theme.switchInset,
      height: 28,
    },
    cardBar: {
      width: theme.actionGap,
      height: 12,
      borderRadius: theme.switchInset,
      backgroundColor: theme.primary,
      opacity: LIGHT_TINT_OPACITY,
    },
    cardBarTall: {
      width: theme.actionGap,
      height: 26,
      borderRadius: theme.switchInset,
      backgroundColor: theme.primary,
    },
    cardBarMid: {
      width: theme.actionGap,
      height: 18,
      borderRadius: theme.switchInset,
      backgroundColor: theme.primary,
      opacity: MIDDLE_TINT_OPACITY,
    },
    colorCard: {
      width: '100%',
      alignSelf: 'stretch',
      gap: theme.dialogGap,
      padding: theme.dialogPadding,
      borderRadius: theme.radiusLarge,
    },
    colorCardCentered: {
      alignItems: 'center',
    },
    colorCardSplit: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
    },
    colorCardStacked: {
      justifyContent: 'flex-end',
      minHeight: 340,
    },
    colorCardOffset: {
      width: 'auto',
      marginLeft: theme.buttonPaddingLarge,
    },
    colorInner: {
      flexGrow: 1,
      flexBasis: 260,
      gap: theme.actionGap,
    },
    // In a stacked card the basis above would become a fixed height.
    colorInnerStacked: {
      flexDirection: 'row',
      flexBasis: 'auto',
      alignSelf: 'stretch',
    },
    colorMotif: {
      flexGrow: 0,
      alignSelf: 'flex-end',
      width: 160,
      height: 120,
    },
    colorMotifRing: {
      width: 96,
      height: 96,
      borderRadius: 48,
      borderWidth: theme.controlHeightSmall,
      opacity: LIGHT_TINT_OPACITY,
    },
    colorMotifLine: {
      height: theme.actionGap,
      marginTop: theme.actionGap,
      borderRadius: theme.actionGap,
      opacity: LIGHT_TINT_OPACITY,
    },
    colorMotifLineShort: {
      width: '60%',
      height: theme.actionGap,
      marginTop: theme.switchInset,
      borderRadius: theme.actionGap,
      opacity: LIGHT_TINT_OPACITY,
    },
    // A row, so the copy's basis stays a width and never becomes a fixed height.
    simplePanel: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      rowGap: theme.dialogGap,
      paddingHorizontal: theme.buttonPaddingLarge,
      paddingVertical: theme.dialogGap,
    },
    simplePanelCentered: {
      justifyContent: 'center',
    },
    simpleDivider: {
      width: 96,
      height: theme.switchInset * 2,
      borderRadius: theme.switchInset,
      backgroundColor: theme.primaryInk,
    },
    shapesPanel: {
      flexGrow: 1,
      flexBasis: 240,
      minHeight: 220,
      padding: theme.buttonPaddingLarge,
      borderRadius: theme.radiusLarge,
    },
    shapeCircle: {
      width: 72,
      height: 72,
      borderRadius: 36,
    },
    shapeSquare: {
      width: 64,
      height: 64,
      borderRadius: theme.radiusMedium,
      opacity: MIDDLE_TINT_OPACITY,
    },
    shapeDiamond: {
      width: 64,
      height: 64,
      borderRadius: theme.radiusMedium,
      transform: [{ rotate: '45deg' }],
    },
    shapeCaption: {
      fontSize: theme.labelSize,
      marginTop: theme.dialogGap,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

export function canSubmitHeroEmail(email: string) {
  return email.trim() != ''
}

export function readHeroHeaderSpec(
  variant: MarketingHeroHeaderVariant,
): HeroHeaderSpec {
  return HERO_HEADER_SPECS[variant]
}

interface RowBodyParts {
  copy: ReactNode
  art: ReactNode
  alignLook?: ViewStyle
}

function showRowBody({ copy, art, alignLook }: RowBodyParts, looks: Looks) {
  return (
    <View style={[looks.row, alignLook]}>
      {copy}
      {art}
    </View>
  )
}

function readAt(words: readonly string[], index: number): string {
  const word = words[index]

  if (word != null) {
    return word
  }

  const isEmpty = words.length == 0

  if (isEmpty) {
    return ''
  }

  return words[0] ?? ''
}

function pickTonePalette(tone: HeroHeaderTone, theme: Theme): HeroPalette {
  switch (tone) {
    case 'neutral':
      return {
        plate: theme.secondary,
        words: theme.foreground,
        shapes: theme.primary,
        mainAction: theme.primary,
        mainActionWords: theme.primaryForeground,
      }

    case 'brand':
      return {
        plate: theme.primary,
        words: theme.primaryForeground,
        shapes: theme.primaryForeground,
        mainAction: theme.primaryForeground,
        mainActionWords: theme.primary,
      }

    case 'ink':
      return {
        plate: theme.foreground,
        words: theme.background,
        shapes: theme.background,
        mainAction: theme.background,
        mainActionWords: theme.foreground,
      }
  }
}
function pickActionsLook(isCentered: boolean, looks: Looks) {
  if (isCentered) {
    return [looks.actions, looks.actionsCentered]
  }

  return looks.actions
}

function pickPlaceLook(place: HeroHeaderPlace, looks: Looks) {
  if (place == 'below') {
    return looks.stackedPart
  }

  return null
}

function pickCopyLook(isCentered: boolean, looks: Looks) {
  if (isCentered) {
    return [looks.copy, looks.copyCentered]
  }

  return looks.copy
}

function pickImagePanelLook(
  index: number,
  looks: Looks,
): ViewStyle | ViewStyle[] {
  switch (index) {
    case 1:
      return [looks.artPanel, looks.imageTall]
    case 2:
      return [looks.artPanel, looks.imageWide]
    case 3:
      return [looks.artPanel, looks.imageRound]
    case 4:
      return [looks.artPanel, looks.imageOffset]
    case 5:
      return [looks.artPanel, looks.imageSplitPanel]
    default:
      return [looks.artPanel, looks.imageShort]
  }
}

function pickFormPanelLook(
  index: number,
  looks: Looks,
): ViewStyle | ViewStyle[] {
  if (index == 1) {
    return looks.formPanel
  }

  return [looks.formPanel, looks.formPanelAlt]
}

function pickAngleShapeLook(tone: HeroHeaderTone, looks: Looks): ViewStyle {
  switch (tone) {
    case 'neutral':
      return looks.angleShapeNeutral

    case 'brand':
      return looks.angleShapeBrand

    case 'ink':
      return looks.angleShapeInk
  }
}

function pickAngleOneLook(index: number, looks: Looks): ViewStyle {
  if (index == 2 || index == 4) {
    return looks.angleBand
  }

  return looks.angleOne
}

function pickAngleTwoLook(index: number, looks: Looks): ViewStyle {
  if (index == 1 || index == 3) {
    return looks.angleBandAlt
  }

  return looks.angleTwo
}

function readScreenKind(index: number): HeroScreenKind {
  if (index <= 2) {
    return 'dashboard'
  }

  if (index <= 4) {
    return 'list'
  }

  if (index <= 6) {
    return 'kanban'
  }

  return 'chart'
}

function readPhoneKind(index: number): HeroPhoneKind {
  switch (index) {
    case 1:
      return 'chat'
    case 2:
      return 'stats'
    case 3:
      return 'gallery'
    default:
      return 'store'
  }
}

function pickCardsPanelLook(
  index: number,
  looks: Looks,
): ViewStyle | ViewStyle[] {
  switch (index) {
    case 3:
    case 10:
      return [looks.cardsPanel, looks.cardsGrid]
    case 6:
    case 9:
      return [looks.cardsPanel, looks.cardsFan]
    case 7:
      return [looks.cardsPanel, looks.cardsRail]
    default:
      return [looks.cardsPanel, looks.cardsStack]
  }
}

function pickCardLook(
  index: number,
  cardIndex: number,
  looks: Looks,
): ViewStyle | ViewStyle[] {
  if (index == 2 || index == 6 || index == 11) {
    if (cardIndex == 0) {
      return [looks.card, looks.cardLead]
    }
  }

  return looks.card
}

function pickColorCardLook(
  index: number,
  looks: Looks,
): ViewStyle | ViewStyle[] {
  switch (index) {
    case 1:
      return [looks.colorCard, looks.colorCardCentered]
    case 2:
      return [looks.colorCard, looks.colorCardSplit]
    case 3:
      return [looks.colorCard, looks.colorCardStacked]
    default:
      return [looks.colorCard, looks.colorCardOffset]
  }
}

function pickSimplePanelLook(
  index: number,
  looks: Looks,
): ViewStyle | ViewStyle[] {
  if (index == 1) {
    return looks.simplePanel
  }

  return [looks.simplePanel, looks.simplePanelCentered]
}

function pickShapeLook(
  motif: HeroHeaderMotif,
  index: number,
  looks: Looks,
): ViewStyle {
  if (motif == 'circles') {
    return looks.shapeCircle
  }

  if (motif == 'squares') {
    return looks.shapeSquare
  }

  if (index == 1) {
    return looks.shapeSquare
  }

  return looks.shapeDiamond
}

export function listMarketingHeroHeaderVariants(): readonly MarketingHeroHeaderVariant[] {
  return MARKETING_HERO_HEADER_VARIANTS
}

function createHeroSpec(
  family: HeroHeaderFamily,
  index: number,
  side: HeroHeaderSide,
  tone: HeroHeaderTone,
  options: {
    cardCount?: number
    isCentered?: boolean
    motif?: HeroHeaderMotif
    place?: HeroHeaderPlace
    showProof?: boolean
  },
): HeroHeaderSpec {
  return {
    cardCount: options.cardCount ?? 0,
    family,
    index,
    isCentered: options.isCentered ?? false,
    motif: options.motif ?? 'none',
    place: options.place ?? 'beside',
    showProof: options.showProof ?? false,
    side,
    tone,
  }
}

export const MARKETING_HERO_HEADER_VARIANTS: readonly MarketingHeroHeaderVariant[] =
  [
    'split-image-01',
    'split-image-02',
    'split-image-03',
    'split-image-04',
    'split-image-05',
    'split-image-06',
    'split-form-01',
    'split-form-02',
    'abstract-angles-01',
    'abstract-angles-02',
    'abstract-angles-03',
    'abstract-angles-04',
    'screen-mockup-01',
    'screen-mockup-02',
    'screen-mockup-03',
    'screen-mockup-04',
    'screen-mockup-05',
    'screen-mockup-06',
    'screen-mockup-07',
    'screen-mockup-08',
    'iphone-mockup-01',
    'iphone-mockup-02',
    'iphone-mockup-03',
    'iphone-mockup-04',
    'color-card-01',
    'color-card-02',
    'color-card-03',
    'color-card-04',
    'card-mockup-01',
    'card-mockup-02',
    'card-mockup-03',
    'card-mockup-04',
    'card-mockup-05',
    'card-mockup-06',
    'card-mockup-07',
    'card-mockup-08',
    'card-mockup-09',
    'card-mockup-10',
    'card-mockup-11',
    'simple-text-01',
    'simple-text-02',
    'geometric-shapes-01',
    'geometric-shapes-03',
    'geometric-shapes-04',
  ]

const HERO_CARD_INDICES = [0, 1, 2, 3] as const

const HERO_HEADER_SPECS: Readonly<
  Record<MarketingHeroHeaderVariant, HeroHeaderSpec>
> = {
  'split-image-01': createHeroSpec('splitImage', 1, 'left', 'neutral', {}),
  'split-image-02': createHeroSpec('splitImage', 2, 'right', 'brand', {
    showProof: true,
  }),
  'split-image-03': createHeroSpec('splitImage', 3, 'left', 'brand', {
    motif: 'rings',
    showProof: true,
  }),
  'split-image-04': createHeroSpec('splitImage', 4, 'right', 'neutral', {}),
  'split-image-05': createHeroSpec('splitImage', 5, 'left', 'ink', {
    motif: 'tiles',
  }),
  'split-image-06': createHeroSpec('splitImage', 6, 'right', 'brand', {
    motif: 'wave',
    showProof: true,
  }),
  'split-form-01': createHeroSpec('splitForm', 1, 'right', 'neutral', {}),
  'split-form-02': createHeroSpec('splitForm', 2, 'left', 'brand', {
    showProof: true,
  }),
  'abstract-angles-01': createHeroSpec(
    'abstractAngles',
    1,
    'right',
    'neutral',
    {
      motif: 'arcs',
      place: 'inside',
    },
  ),
  'abstract-angles-02': createHeroSpec('abstractAngles', 2, 'left', 'brand', {
    motif: 'bars',
    place: 'inside',
  }),
  'abstract-angles-03': createHeroSpec('abstractAngles', 3, 'right', 'brand', {
    motif: 'arcs',
    place: 'inside',
  }),
  'abstract-angles-04': createHeroSpec('abstractAngles', 4, 'left', 'ink', {
    motif: 'bars',
    place: 'inside',
  }),
  'screen-mockup-01': createHeroSpec('screenMockup', 1, 'right', 'neutral', {
    place: 'below',
  }),
  'screen-mockup-02': createHeroSpec('screenMockup', 2, 'right', 'brand', {
    motif: 'dots',
  }),
  'screen-mockup-03': createHeroSpec('screenMockup', 3, 'left', 'neutral', {
    motif: 'bars',
    place: 'below',
  }),
  'screen-mockup-04': createHeroSpec('screenMockup', 4, 'left', 'brand', {
    motif: 'tiles',
  }),
  'screen-mockup-05': createHeroSpec('screenMockup', 5, 'right', 'ink', {
    motif: 'dots',
  }),
  'screen-mockup-06': createHeroSpec('screenMockup', 6, 'right', 'brand', {
    motif: 'wave',
    place: 'below',
  }),
  'screen-mockup-07': createHeroSpec('screenMockup', 7, 'left', 'neutral', {
    motif: 'bars',
  }),
  'screen-mockup-08': createHeroSpec('screenMockup', 8, 'right', 'brand', {
    motif: 'rings',
    showProof: true,
  }),
  'iphone-mockup-01': createHeroSpec('iphoneMockup', 1, 'right', 'neutral', {}),
  'iphone-mockup-02': createHeroSpec('iphoneMockup', 2, 'left', 'brand', {}),
  'iphone-mockup-03': createHeroSpec('iphoneMockup', 3, 'right', 'ink', {
    showProof: true,
  }),
  'iphone-mockup-04': createHeroSpec('iphoneMockup', 4, 'left', 'brand', {
    motif: 'dots',
  }),
  'color-card-01': createHeroSpec('colorCard', 1, 'left', 'brand', {
    isCentered: true,
    place: 'inside',
  }),
  'color-card-02': createHeroSpec('colorCard', 2, 'right', 'ink', {
    place: 'inside',
  }),
  'color-card-03': createHeroSpec('colorCard', 3, 'left', 'brand', {
    isCentered: true,
    place: 'inside',
    showProof: true,
  }),
  'color-card-04': createHeroSpec('colorCard', 4, 'left', 'neutral', {
    place: 'inside',
  }),
  'card-mockup-01': createHeroSpec('cardMockup', 1, 'right', 'neutral', {
    cardCount: 2,
  }),
  'card-mockup-02': createHeroSpec('cardMockup', 2, 'left', 'brand', {
    cardCount: 3,
  }),
  'card-mockup-03': createHeroSpec('cardMockup', 3, 'right', 'neutral', {
    cardCount: 4,
    place: 'below',
  }),
  'card-mockup-04': createHeroSpec('cardMockup', 4, 'right', 'ink', {
    cardCount: 2,
    showProof: true,
  }),
  'card-mockup-05': createHeroSpec('cardMockup', 5, 'left', 'brand', {
    cardCount: 3,
  }),
  'card-mockup-06': createHeroSpec('cardMockup', 6, 'right', 'brand', {
    cardCount: 4,
  }),
  'card-mockup-07': createHeroSpec('cardMockup', 7, 'left', 'neutral', {
    cardCount: 2,
    motif: 'dots',
    place: 'below',
  }),
  'card-mockup-08': createHeroSpec('cardMockup', 8, 'left', 'neutral', {
    cardCount: 3,
  }),
  'card-mockup-09': createHeroSpec('cardMockup', 9, 'right', 'ink', {
    cardCount: 4,
    showProof: true,
  }),
  'card-mockup-10': createHeroSpec('cardMockup', 10, 'right', 'brand', {
    cardCount: 3,
    motif: 'rings',
    place: 'below',
  }),
  'card-mockup-11': createHeroSpec('cardMockup', 11, 'right', 'brand', {
    cardCount: 2,
    motif: 'wave',
  }),
  'simple-text-01': createHeroSpec('simpleText', 1, 'left', 'neutral', {
    place: 'inside',
  }),
  'simple-text-02': createHeroSpec('simpleText', 2, 'right', 'ink', {
    isCentered: true,
    place: 'inside',
    showProof: true,
  }),
  'geometric-shapes-01': createHeroSpec(
    'geometricShapes',
    1,
    'left',
    'neutral',
    {
      motif: 'circles',
    },
  ),
  'geometric-shapes-03': createHeroSpec(
    'geometricShapes',
    3,
    'right',
    'brand',
    { motif: 'squares', showProof: true },
  ),
  'geometric-shapes-04': createHeroSpec('geometricShapes', 4, 'left', 'brand', {
    motif: 'triangles',
  }),
}

prepareLooks(describeLooks)
