import { type ReactElement, type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { TextField } from './text-field'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

export type MarketingNewsletterCtaLayout =
  | 'iphone01'
  | 'iphone02'
  | 'iphone03'
  | 'iphone04'
  | 'screen01'
  | 'screen02'
  | 'screen03'
  | 'screen04'
  | 'horizontalCard'
  | 'verticalCard'
  | 'horizontalCardBrand'
  | 'verticalCardBrand'
  | 'simpleCentered'
  | 'simpleLeft'
  | 'simpleCenteredBrand'
  | 'simpleLeftBrand'

export interface NewsletterWords {
  eyebrow: string
  heading: string
  supporting: string
  emailLabel: string
  emailPlaceholder: string
  submitLabel: string
  footnote: string
  confirmation: string
  mockupCaption: string
  startOverLabel?: string
}

interface NewsletterCtaProps {
  layout: MarketingNewsletterCtaLayout
  words: NewsletterWords
  onSubscribe?: (email: string) => void
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface NewsletterDraft {
  isSubscribed: boolean
  typedEmail: string
  onTypeEmail: (nextEmail: string) => void
  onSubmitEmail: () => void
  words: NewsletterWords
  formHeight: number
  onFormLayout: (event: LayoutChangeEvent) => void
  onStartOver: () => void
}

interface NewsletterPattern {
  alignment: 'center' | 'left'
  card: 'horizontal' | 'vertical' | 'none'
  frame: 'iphone' | 'screen' | 'none'
  isBrand: boolean
  step: number
}

function showNewsletterFootnote(
  pattern: NewsletterPattern,
  words: NewsletterWords,
  looks: Looks,
): ReactElement {
  const centerLook = pattern.alignment == 'center' && looks.textCentered
  const footnoteLook = pattern.isBrand ? looks.footnoteBrand : looks.footnote

  return <Text style={[footnoteLook, centerLook]}>{words.footnote}</Text>
}

function showNewsletterTitle(
  pattern: NewsletterPattern,
  words: NewsletterWords,
  looks: Looks,
): ReactElement {
  const centerLook = pattern.alignment == 'center' && looks.textCentered

  return (
    <>
      <Text
        style={[looks.eyebrow, pattern.isBrand ? looks.eyebrowBrand : null]}
      >
        {words.eyebrow}
      </Text>
      <Text
        style={[
          looks.heading,
          pattern.isBrand ? looks.headingBrand : null,
          centerLook,
        ]}
      >
        {words.heading}
      </Text>
    </>
  )
}

function showShortNewsletterWords(
  pattern: NewsletterPattern,
  words: NewsletterWords,
  looks: Looks,
): ReactElement {
  const alignLook =
    pattern.alignment == 'center' ? looks.wordsCenter : looks.wordsLeft

  return (
    <View style={[looks.words, alignLook]}>
      {showNewsletterTitle(pattern, words, looks)}
    </View>
  )
}

function showNewsletterWords(
  pattern: NewsletterPattern,
  words: NewsletterWords,
  looks: Looks,
): ReactElement {
  const alignLook =
    pattern.alignment == 'center' ? looks.wordsCenter : looks.wordsLeft
  const centerLook = pattern.alignment == 'center' && looks.textCentered

  return (
    <View style={[looks.words, alignLook]}>
      {showNewsletterTitle(pattern, words, looks)}
      <Text
        style={[
          looks.supporting,
          pattern.isBrand ? looks.supportingBrand : null,
          centerLook,
        ]}
      >
        {words.supporting}
      </Text>
    </View>
  )
}

function showNewsletterForm(
  pattern: NewsletterPattern,
  draft: NewsletterDraft,
  looks: Looks,
): ReactElement {
  if (draft.isSubscribed) {
    const sentHeight = { minHeight: draft.formHeight }
    const startOverLabel = draft.words.startOverLabel
    let startOverButton = null

    if (startOverLabel != null) {
      startOverButton = (
        <Button
          entrance="none"
          label={startOverLabel}
          onPress={draft.onStartOver}
          size="small"
          variant={pattern.isBrand ? 'secondary' : 'outline'}
        />
      )
    }

    return (
      <View style={[looks.sent, sentHeight]}>
        <Text
          style={[
            pattern.isBrand ? looks.confirmationBrand : looks.confirmation,
            pattern.alignment == 'center' && looks.textCentered,
          ]}
        >
          {draft.words.confirmation}
        </Text>
        {startOverButton}
      </View>
    )
  }

  const field = (
    <View style={pattern.isBrand ? looks.fieldPanel : looks.grow}>
      <TextField
        entrance="none"
        fieldKind="email"
        label={draft.words.emailLabel}
        placeholder={draft.words.emailPlaceholder}
        typedText={draft.typedEmail}
        onType={draft.onTypeEmail}
      />
    </View>
  )

  return (
    <View onLayout={draft.onFormLayout} style={looks.form}>
      {field}
      <Button
        entrance="none"
        label={draft.words.submitLabel}
        variant={pattern.isBrand ? 'secondary' : 'primary'}
        onPress={draft.onSubmitEmail}
      />
    </View>
  )
}

function showPhoneShell(
  children: ReactNode,
  pattern: NewsletterPattern,
  looks: Looks,
): ReactElement {
  return (
    <View style={looks.iphoneShell}>
      <View style={looks.iphoneBar}>
        <View style={looks.iphoneSpeaker} />
      </View>
      <View
        style={[looks.iphoneScreen, pattern.isBrand ? looks.brandPlate : null]}
      >
        {children}
      </View>
    </View>
  )
}

function showIphoneCta(
  pattern: NewsletterPattern,
  draft: NewsletterDraft,
  looks: Looks,
): ReactElement {
  const words = draft.words

  if (pattern.step == 2) {
    return (
      <View style={looks.iphoneSplit}>
        {showPhoneShell(
          <View style={looks.iphoneStack}>
            {showShortNewsletterWords(pattern, words, looks)}
          </View>,
          pattern,
          looks,
        )}
        <View style={looks.grow}>
          {showNewsletterWords(pattern, words, looks)}
          {showNewsletterForm(pattern, draft, looks)}
          {showNewsletterFootnote(pattern, words, looks)}
        </View>
      </View>
    )
  }

  if (pattern.step == 3) {
    return (
      <View style={looks.iphoneWrap}>
        {showPhoneShell(
          <View style={looks.iphoneStack}>
            {showShortNewsletterWords(pattern, words, looks)}
            <View
              style={[
                looks.iphoneBand,
                pattern.isBrand ? looks.brandPlate : null,
              ]}
            >
              <Text
                style={[
                  looks.footnote,
                  pattern.isBrand ? looks.footnoteBrand : null,
                ]}
              >
                {words.footnote}
              </Text>
            </View>
          </View>,
          pattern,
          looks,
        )}
        {showNewsletterForm(pattern, draft, looks)}
      </View>
    )
  }

  if (pattern.step == 4) {
    return (
      <View style={looks.iphoneSplit}>
        <View style={looks.grow}>
          {showNewsletterWords(pattern, words, looks)}
          {showNewsletterForm(pattern, draft, looks)}
          {showNewsletterFootnote(pattern, words, looks)}
        </View>
        {showPhoneShell(
          <View style={looks.iphoneStack}>
            <Text
              style={[
                looks.heading,
                pattern.isBrand ? looks.headingBrand : null,
              ]}
            >
              {words.heading}
            </Text>
            <Text
              style={[
                looks.eyebrow,
                pattern.isBrand ? looks.eyebrowBrand : null,
              ]}
            >
              {words.eyebrow}
            </Text>
          </View>,
          pattern,
          looks,
        )}
      </View>
    )
  }

  return (
    <View style={looks.iphoneWrap}>
      {showPhoneShell(
        <View style={looks.iphoneStack}>
          {showNewsletterWords(pattern, words, looks)}
          {showNewsletterForm(pattern, draft, looks)}
        </View>,
        pattern,
        looks,
      )}
      {showNewsletterFootnote(pattern, words, looks)}
    </View>
  )
}

function showScreenShell(children: ReactNode, looks: Looks): ReactElement {
  return (
    <View style={looks.screenShell}>
      <View style={looks.screenBar}>
        <View style={looks.screenDot} />
        <View style={looks.screenDot} />
        <View style={looks.screenDot} />
      </View>
      <View style={looks.screenBody}>{children}</View>
    </View>
  )
}

function showScreenCta(
  pattern: NewsletterPattern,
  draft: NewsletterDraft,
  looks: Looks,
): ReactElement {
  const words = draft.words

  if (pattern.step == 2) {
    return showScreenShell(
      <View style={looks.screenStack}>
        <View
          style={[looks.screenBand, pattern.isBrand ? looks.brandPlate : null]}
        >
          {showShortNewsletterWords(pattern, words, looks)}
        </View>
        <View style={looks.wordsCenter}>
          <Text style={looks.supporting}>{words.supporting}</Text>
          {showNewsletterForm(pattern, draft, looks)}
          {showNewsletterFootnote(pattern, words, looks)}
        </View>
      </View>,
      looks,
    )
  }

  if (pattern.step == 3) {
    return showScreenShell(
      <View style={looks.screenSplit}>
        <View style={looks.screenRail}>
          <Text style={looks.screenRailText}>{words.mockupCaption}</Text>
        </View>
        <View style={looks.screenPane}>
          {showNewsletterWords(pattern, words, looks)}
          {showNewsletterForm(pattern, draft, looks)}
          {showNewsletterFootnote(pattern, words, looks)}
        </View>
      </View>,
      looks,
    )
  }

  if (pattern.step == 4) {
    return showScreenShell(
      <View style={looks.screenStack}>
        {showNewsletterWords(pattern, words, looks)}
        <View style={looks.screenStrip}>
          <Text
            style={[looks.eyebrow, pattern.isBrand ? looks.eyebrowBrand : null]}
          >
            {words.eyebrow}
          </Text>
        </View>
        {showNewsletterForm(pattern, draft, looks)}
        {showNewsletterFootnote(pattern, words, looks)}
      </View>,
      looks,
    )
  }

  return showScreenShell(
    <View style={looks.screenSplit}>
      <View style={looks.screenPane}>
        {showNewsletterWords(pattern, words, looks)}
        {showNewsletterFootnote(pattern, words, looks)}
      </View>
      <View style={looks.screenPane}>
        {showNewsletterForm(pattern, draft, looks)}
      </View>
    </View>,
    looks,
  )
}

function showNewsletterCard(
  pattern: NewsletterPattern,
  draft: NewsletterDraft,
  looks: Looks,
): ReactElement {
  if (pattern.card == 'horizontal') {
    return (
      <View
        style={
          pattern.isBrand
            ? [looks.card, looks.cardBrand, looks.cardHorizontal]
            : [looks.card, looks.cardHorizontal]
        }
      >
        <View style={looks.cardWords}>
          {showNewsletterWords(pattern, draft.words, looks)}
          {showNewsletterFootnote(pattern, draft.words, looks)}
        </View>
        <View style={looks.cardForm}>
          {showNewsletterForm(pattern, draft, looks)}
        </View>
      </View>
    )
  }

  return (
    <View
      style={
        pattern.isBrand
          ? [looks.card, looks.cardBrand, looks.cardVertical]
          : [looks.card, looks.cardVertical]
      }
    >
      {showNewsletterWords(pattern, draft.words, looks)}
      {showNewsletterForm(pattern, draft, looks)}
      {showNewsletterFootnote(pattern, draft.words, looks)}
    </View>
  )
}

function showNewsletterSimple(
  pattern: NewsletterPattern,
  draft: NewsletterDraft,
  looks: Looks,
): ReactElement {
  const alignLook =
    pattern.alignment == 'center' ? looks.simpleCenter : looks.simpleLeft

  return (
    <View
      style={
        pattern.isBrand
          ? [looks.simple, looks.simpleBrand, alignLook]
          : [looks.simple, alignLook]
      }
    >
      {showNewsletterWords(pattern, draft.words, looks)}
      {showNewsletterForm(pattern, draft, looks)}
      {showNewsletterFootnote(pattern, draft.words, looks)}
    </View>
  )
}

function showNewsletterCta(
  pattern: NewsletterPattern,
  draft: NewsletterDraft,
  looks: Looks,
): ReactElement {
  if (pattern.frame == 'iphone') {
    return showIphoneCta(pattern, draft, looks)
  }

  if (pattern.frame == 'screen') {
    return showScreenCta(pattern, draft, looks)
  }

  if (pattern.card != 'none') {
    return showNewsletterCard(pattern, draft, looks)
  }

  return showNewsletterSimple(pattern, draft, looks)
}

export function MarketingNewsletterCta({
  entrance = 'rise',
  layout,
  onSubscribe,
  words,
  style,
}: NewsletterCtaProps) {
  const looks = useLooks(describeLooks)
  const [typedEmail, setTypedEmail] = useState('')
  const [isSubscribed, setIsSubscribed] = useState(false)
  const pattern = readNewsletterPattern(layout)
  const [formHeight, setFormHeight] = useState(0)

  function rememberFormHeight(event: LayoutChangeEvent) {
    setFormHeight(event.nativeEvent.layout.height)
  }

  function startOver() {
    setTypedEmail('')
    setIsSubscribed(false)
  }

  function handleTypeEmail(nextEmail: string) {
    setTypedEmail(nextEmail)
  }

  function handleSubmitEmail() {
    const canSubmit = canSubmitNewsletterEmail(typedEmail)

    if (canSubmit == false) {
      return
    }

    if (onSubscribe != null) {
      onSubscribe(typedEmail.trim())
    }

    setIsSubscribed(true)
  }

  const draft: NewsletterDraft = {
    isSubscribed,
    typedEmail,
    onTypeEmail: handleTypeEmail,
    onSubmitEmail: handleSubmitEmail,
    words,
    formHeight,
    onFormLayout: rememberFormHeight,
    onStartOver: startOver,
  }

  return (
    <Entrance preset={entrance} style={[looks.frame, style]}>
      {showNewsletterCta(pattern, draft, looks)}
    </Entrance>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    frame: {
      width: '100%',
      alignItems: 'center',
    },
    words: {
      gap: theme.captionGap,
    },
    textCentered: {
      textAlign: 'center',
    },
    sent: {
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.actionGap,
    },
    wordsCenter: {
      alignItems: 'center',
    },
    wordsLeft: {
      alignItems: 'flex-start',
    },
    eyebrow: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    heading: {
      color: theme.foreground,
      fontSize: theme.pageTitleSize,
      fontWeight: '700',
    },
    supporting: {
      color: theme.mutedForeground,
      fontSize: theme.bodySize,
      lineHeight: 24,
    },
    footnote: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    eyebrowBrand: {
      color: theme.primaryForeground,
    },
    headingBrand: {
      color: theme.primaryForeground,
    },
    supportingBrand: {
      color: theme.primaryForeground,
    },
    footnoteBrand: {
      color: theme.primaryForeground,
    },
    confirmation: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    confirmationBrand: {
      color: theme.primaryForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    form: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-end',
      gap: theme.actionGap,
    },
    grow: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 180,
    },
    // The field draws its label in the page ink, so on brand it needs page paper.
    fieldPanel: {
      flexGrow: 1,
      flexShrink: 1,
      padding: theme.actionGap,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.background,
    },
    brandPlate: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    iphoneWrap: {
      width: '100%',
      alignItems: 'center',
      gap: theme.dialogGap,
    },
    iphoneSplit: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      alignItems: 'center',
      gap: theme.dialogGap,
    },
    iphoneStack: {
      gap: theme.dialogGap,
    },
    iphoneShell: {
      width: 320,
      maxWidth: '100%',
      padding: 10,
      borderWidth: 2,
      borderColor: theme.border,
      borderRadius: 32,
      backgroundColor: theme.card,
      gap: 8,
    },
    iphoneBar: {
      height: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    iphoneSpeaker: {
      width: 44,
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.border,
    },
    iphoneScreen: {
      minHeight: 240,
      padding: theme.buttonPaddingHorizontal,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 22,
      backgroundColor: theme.secondary,
      gap: theme.dialogGap,
    },
    iphoneBand: {
      padding: theme.buttonPaddingHorizontal,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    screenShell: {
      width: '100%',
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.card,
      overflow: 'hidden',
    },
    screenBar: {
      height: 32,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: theme.buttonPaddingHorizontal,
      backgroundColor: theme.secondary,
    },
    screenDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.border,
    },
    screenBody: {
      padding: theme.dialogPadding,
      gap: theme.dialogGap,
    },
    screenSplit: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: theme.dialogGap,
    },
    screenStack: {
      gap: theme.dialogGap,
    },
    screenPane: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 180,
      gap: theme.dialogGap,
    },
    screenRail: {
      width: 88,
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.actionGap,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    screenRailText: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      textAlign: 'center',
    },
    screenBand: {
      padding: theme.dialogPadding,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    screenStrip: {
      paddingVertical: theme.actionGap,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: theme.border,
    },
    card: {
      width: '100%',
      padding: theme.dialogPadding,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.card,
      gap: theme.dialogGap,
    },
    cardBrand: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    cardHorizontal: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.dialogGap,
    },
    cardVertical: {
      flexDirection: 'column',
      alignItems: 'stretch',
    },
    cardWords: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 200,
      gap: theme.captionGap,
      maxWidth: 360,
    },
    cardForm: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 220,
      maxWidth: '100%',
    },
    simple: {
      width: '100%',
      padding: theme.dialogPadding,
      borderRadius: theme.radiusLarge,
      gap: theme.dialogGap,
    },
    simpleBrand: {
      backgroundColor: theme.primary,
    },
    simpleCenter: {
      alignItems: 'center',
    },
    simpleLeft: {
      alignItems: 'flex-start',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

export function canSubmitNewsletterEmail(email: string): boolean {
  const trimmedEmail = email.trim()
  const atIndex = trimmedEmail.indexOf('@')
  const isAtMissing = atIndex <= 0

  if (isAtMissing) {
    return false
  }

  const domain = trimmedEmail.slice(atIndex + 1)
  const dotIndex = domain.indexOf('.')
  const isDotMissing = dotIndex <= 0

  if (isDotMissing) {
    return false
  }

  const isDotLast = dotIndex == domain.length - 1

  return isDotLast == false
}

export function readNewsletterPattern(
  layout: MarketingNewsletterCtaLayout,
): NewsletterPattern {
  switch (layout) {
    case 'iphone01':
      return {
        alignment: 'center',
        card: 'none',
        frame: 'iphone',
        isBrand: false,
        step: 1,
      }
    case 'iphone02':
      return {
        alignment: 'left',
        card: 'none',
        frame: 'iphone',
        isBrand: false,
        step: 2,
      }
    case 'iphone03':
      return {
        alignment: 'center',
        card: 'none',
        frame: 'iphone',
        isBrand: false,
        step: 3,
      }
    case 'iphone04':
      return {
        alignment: 'left',
        card: 'none',
        frame: 'iphone',
        isBrand: false,
        step: 4,
      }
    case 'screen01':
      return {
        alignment: 'left',
        card: 'none',
        frame: 'screen',
        isBrand: false,
        step: 1,
      }
    case 'screen02':
      return {
        alignment: 'center',
        card: 'none',
        frame: 'screen',
        isBrand: false,
        step: 2,
      }
    case 'screen03':
      return {
        alignment: 'left',
        card: 'none',
        frame: 'screen',
        isBrand: false,
        step: 3,
      }
    case 'screen04':
      return {
        alignment: 'left',
        card: 'none',
        frame: 'screen',
        isBrand: false,
        step: 4,
      }
    case 'horizontalCard':
      return {
        alignment: 'left',
        card: 'horizontal',
        frame: 'none',
        isBrand: false,
        step: 0,
      }
    case 'verticalCard':
      return {
        alignment: 'left',
        card: 'vertical',
        frame: 'none',
        isBrand: false,
        step: 0,
      }
    case 'horizontalCardBrand':
      return {
        alignment: 'left',
        card: 'horizontal',
        frame: 'none',
        isBrand: true,
        step: 0,
      }
    case 'verticalCardBrand':
      return {
        alignment: 'left',
        card: 'vertical',
        frame: 'none',
        isBrand: true,
        step: 0,
      }
    case 'simpleCentered':
      return {
        alignment: 'center',
        card: 'none',
        frame: 'none',
        isBrand: false,
        step: 0,
      }
    case 'simpleLeft':
      return {
        alignment: 'left',
        card: 'none',
        frame: 'none',
        isBrand: false,
        step: 0,
      }
    case 'simpleCenteredBrand':
      return {
        alignment: 'center',
        card: 'none',
        frame: 'none',
        isBrand: true,
        step: 0,
      }
    case 'simpleLeftBrand':
      return {
        alignment: 'left',
        card: 'none',
        frame: 'none',
        isBrand: true,
        step: 0,
      }
  }
}

prepareLooks(describeLooks)
