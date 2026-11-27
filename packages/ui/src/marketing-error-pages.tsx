import { type ReactElement, type ReactNode, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { Badge } from './badge'
import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { HeaderNavigation } from './header-navigation'
import { TextField } from './text-field'
import { theme } from './theme'

export type MarketingErrorVariant =
  | 'notFound'
  | 'search'
  | 'forbidden'
  | 'serverError'
  | 'maintenance'
  | 'offline'
  | 'expired'
  | 'rateLimited'
  | 'paymentFailed'
  | 'unknown'

export type ErrorLayout = 'centered' | 'split' | 'card'

export type ErrorAlignment = 'center' | 'left'

export type ErrorPanelTone = 'plain' | 'muted'

export interface MarketingErrorLink {
  name: string
  sublinks: readonly string[]
}

export interface MarketingErrorWords {
  productName: string
  menu: string
  closeMenu: string
  currentCaption: string
  primaryAction: string
  secondaryAction: string
  footerNote: string
  footerLinks: readonly string[]
  homeAction: string
  supportAction: string
  retryAction: string
  notFoundCode: string
  notFoundEyebrow: string
  notFoundTitle: string
  notFoundMessage: string
  searchCode: string
  searchEyebrow: string
  searchTitle: string
  searchMessage: string
  searchLabel: string
  searchPlaceholder: string
  searchAction: string
  searchConfirmation: string
  searchSuggestions: readonly string[]
  forbiddenCode: string
  forbiddenEyebrow: string
  forbiddenTitle: string
  forbiddenMessage: string
  signedInLabel: string
  signedInValue: string
  workspaceLabel: string
  workspaceValue: string
  switchAccountAction: string
  requestAccessAction: string
  serverCode: string
  serverEyebrow: string
  serverTitle: string
  serverMessage: string
  statusLabel: string
  statusValue: string
  statusAction: string
  maintenanceCode: string
  maintenanceEyebrow: string
  maintenanceTitle: string
  maintenanceMessage: string
  windowLabel: string
  windowValue: string
  updateTitle: string
  updateLines: readonly string[]
  notifyAction: string
  offlineCode: string
  offlineEyebrow: string
  offlineTitle: string
  offlineMessage: string
  checkTitle: string
  checkLines: readonly string[]
  reconnectAction: string
  expiredCode: string
  expiredEyebrow: string
  expiredTitle: string
  expiredMessage: string
  invitationLabel: string
  invitationValue: string
  resendAction: string
  rateCode: string
  rateEyebrow: string
  rateTitle: string
  rateMessage: string
  waitLabel: string
  waitValue: string
  retryNowAction: string
  paymentCode: string
  paymentEyebrow: string
  paymentTitle: string
  paymentMessage: string
  invoiceLabel: string
  invoiceValue: string
  amountLabel: string
  amountValue: string
  updatePaymentAction: string
  billingAction: string
  unknownCode: string
  unknownEyebrow: string
  unknownTitle: string
  unknownMessage: string
  referenceLabel: string
  referenceValue: string
  reportAction: string
}

export interface MarketingErrorPagesProps {
  variant: MarketingErrorVariant
  words: MarketingErrorWords
  links: readonly MarketingErrorLink[]
  onPrimaryPress?: () => void
  onSecondaryPress?: () => void
  entrance?: EntrancePreset
}

export interface ErrorHeaderProps {
  words: MarketingErrorWords
  links: readonly MarketingErrorLink[]
  entrance?: EntrancePreset
}

export interface ErrorFooterProps {
  words: MarketingErrorWords
}

export interface ErrorHeadingProps {
  eyebrow: string
  title: string
  message: string
  code?: string | null
  align?: ErrorAlignment
}

export interface ErrorActionsProps {
  primary: string
  secondary?: string | null
  align?: ErrorAlignment
  onPrimaryPress?: () => void
  onSecondaryPress?: () => void
}

export interface ErrorPanelProps {
  children: ReactNode
  tone?: ErrorPanelTone
}

export interface ErrorKeyValueProps {
  label: string
  value: string
}

export interface ErrorChecklistProps {
  title: string
  lines: readonly string[]
}

export interface ErrorSearchProps {
  label: string
  placeholder: string
  action: string
  confirmation: string
  suggestions: readonly string[]
}

interface ErrorPageProps {
  words: MarketingErrorWords
  onPrimaryPress?: (() => void) | undefined
  onSecondaryPress?: (() => void) | undefined
}

export function MarketingErrorHeader({
  words,
  links,
  entrance = 'none',
}: ErrorHeaderProps) {
  return (
    <HeaderNavigation
      closeMenuLabel={words.closeMenu}
      currentCaption={words.currentCaption}
      entrance={entrance}
      links={links}
      menuLabel={words.menu}
      primaryAction={words.primaryAction}
      productName={words.productName}
      secondaryAction={words.secondaryAction}
      tier="simple"
    />
  )
}

export function MarketingErrorFooter({ words }: ErrorFooterProps) {
  return (
    <View style={looks.footer}>
      <Text style={looks.footerNote}>{words.footerNote}</Text>

      <View style={looks.footerLinks}>
        {words.footerLinks.map(showFooterLink)}
      </View>
    </View>
  )
}

export function MarketingErrorHeading({
  eyebrow,
  title,
  message,
  code = null,
  align = 'center',
}: ErrorHeadingProps) {
  const isLeft = align == 'left'

  return (
    <View style={[looks.heading, isLeft ? looks.headingLeft : null]}>
      <Badge entrance="none" variant="secondary">
        {eyebrow}
      </Badge>

      {code == null ? null : (
        <Text style={[looks.code, isLeft ? looks.codeLeft : null]}>{code}</Text>
      )}

      <Text
        accessibilityRole="header"
        style={[looks.title, isLeft ? looks.titleLeft : null]}
      >
        {title}
      </Text>

      <Text style={[looks.message, isLeft ? looks.messageLeft : null]}>
        {message}
      </Text>
    </View>
  )
}

export function MarketingErrorActions({
  primary,
  secondary = null,
  align = 'center',
  onPrimaryPress,
  onSecondaryPress,
}: ErrorActionsProps) {
  const isLeft = align == 'left'

  return (
    <View style={[looks.actions, isLeft ? looks.actionsLeft : null]}>
      <Button
        entrance="none"
        label={primary}
        {...(onPrimaryPress ? { onPress: onPrimaryPress } : {})}
      />

      {secondary == null ? null : (
        <Button
          entrance="none"
          label={secondary}
          variant="outline"
          {...(onSecondaryPress ? { onPress: onSecondaryPress } : {})}
        />
      )}
    </View>
  )
}

export function MarketingErrorPanel({
  children,
  tone = 'plain',
}: ErrorPanelProps) {
  return <View style={[looks.panel, pickPanelLook(tone)]}>{children}</View>
}

export function MarketingErrorKeyValue({ label, value }: ErrorKeyValueProps) {
  return (
    <View style={looks.pair}>
      <Text style={looks.pairLabel}>{label}</Text>
      <Text style={looks.pairValue}>{value}</Text>
    </View>
  )
}

export function MarketingErrorChecklist({ title, lines }: ErrorChecklistProps) {
  return (
    <View style={looks.checklist}>
      <Text style={looks.checkTitle}>{title}</Text>
      {lines.map(showCheckLine)}
    </View>
  )
}

export function MarketingErrorSearch({
  label,
  placeholder,
  action,
  confirmation,
  suggestions,
}: ErrorSearchProps) {
  const [typedQuery, setTypedQuery] = useState('')
  const [shownConfirmation, setShownConfirmation] = useState<string | null>(
    null,
  )

  function handleType(nextTypedText: string) {
    setTypedQuery(nextTypedText)
  }

  function handleSearchPress() {
    setShownConfirmation(confirmation)
  }

  return (
    <View style={looks.search}>
      <TextField
        entrance="none"
        label={label}
        placeholder={placeholder}
        typedText={typedQuery}
        onType={handleType}
      />

      <Button entrance="none" label={action} onPress={handleSearchPress} />

      <View style={looks.suggestions}>{suggestions.map(showSuggestion)}</View>

      {shownConfirmation == null ? null : (
        <Text accessibilityLiveRegion="polite" style={looks.confirmation}>
          {shownConfirmation}
        </Text>
      )}
    </View>
  )
}

function NotFoundPage({
  words,
  onPrimaryPress,
  onSecondaryPress,
}: ErrorPageProps) {
  return (
    <View style={looks.stack}>
      <MarketingErrorHeading
        code={words.notFoundCode}
        eyebrow={words.notFoundEyebrow}
        message={words.notFoundMessage}
        title={words.notFoundTitle}
      />

      <MarketingErrorActions
        {...(onPrimaryPress ? { onPrimaryPress } : {})}
        {...(onSecondaryPress ? { onSecondaryPress } : {})}
        primary={words.homeAction}
        secondary={words.supportAction}
      />
    </View>
  )
}

function SearchPage({ words }: ErrorPageProps) {
  return (
    <View style={looks.stack}>
      <MarketingErrorHeading
        code={words.searchCode}
        eyebrow={words.searchEyebrow}
        message={words.searchMessage}
        title={words.searchTitle}
      />

      <MarketingErrorSearch
        action={words.searchAction}
        confirmation={words.searchConfirmation}
        label={words.searchLabel}
        placeholder={words.searchPlaceholder}
        suggestions={words.searchSuggestions}
      />
    </View>
  )
}

function ForbiddenPage({
  words,
  onPrimaryPress,
  onSecondaryPress,
}: ErrorPageProps) {
  return (
    <View style={looks.split}>
      <View style={looks.codePlate}>
        <Text style={looks.codePlateText}>{words.forbiddenCode}</Text>
      </View>

      <View style={looks.splitBody}>
        <MarketingErrorHeading
          align="left"
          eyebrow={words.forbiddenEyebrow}
          message={words.forbiddenMessage}
          title={words.forbiddenTitle}
        />

        <View style={looks.pairs}>
          <MarketingErrorKeyValue
            label={words.signedInLabel}
            value={words.signedInValue}
          />
          <MarketingErrorKeyValue
            label={words.workspaceLabel}
            value={words.workspaceValue}
          />
        </View>

        <MarketingErrorActions
          align="left"
          {...(onPrimaryPress ? { onPrimaryPress } : {})}
          {...(onSecondaryPress ? { onSecondaryPress } : {})}
          primary={words.switchAccountAction}
          secondary={words.requestAccessAction}
        />
      </View>
    </View>
  )
}

function ServerErrorPage({
  words,
  onPrimaryPress,
  onSecondaryPress,
}: ErrorPageProps) {
  return (
    <View style={looks.stack}>
      <MarketingErrorHeading
        code={words.serverCode}
        eyebrow={words.serverEyebrow}
        message={words.serverMessage}
        title={words.serverTitle}
      />

      <MarketingErrorPanel tone="muted">
        <MarketingErrorKeyValue
          label={words.statusLabel}
          value={words.statusValue}
        />
      </MarketingErrorPanel>

      <MarketingErrorActions
        {...(onPrimaryPress ? { onPrimaryPress } : {})}
        {...(onSecondaryPress ? { onSecondaryPress } : {})}
        primary={words.retryAction}
        secondary={words.statusAction}
      />
    </View>
  )
}

function MaintenancePage({
  words,
  onPrimaryPress,
  onSecondaryPress,
}: ErrorPageProps) {
  return (
    <MarketingErrorPanel>
      <MarketingErrorHeading
        code={words.maintenanceCode}
        eyebrow={words.maintenanceEyebrow}
        message={words.maintenanceMessage}
        title={words.maintenanceTitle}
      />

      <MarketingErrorKeyValue
        label={words.windowLabel}
        value={words.windowValue}
      />

      <MarketingErrorChecklist
        lines={words.updateLines}
        title={words.updateTitle}
      />

      <MarketingErrorActions
        {...(onPrimaryPress ? { onPrimaryPress } : {})}
        {...(onSecondaryPress ? { onSecondaryPress } : {})}
        primary={words.notifyAction}
        secondary={words.homeAction}
      />
    </MarketingErrorPanel>
  )
}

function OfflinePage({
  words,
  onPrimaryPress,
  onSecondaryPress,
}: ErrorPageProps) {
  return (
    <View style={looks.stack}>
      <MarketingErrorHeading
        code={words.offlineCode}
        eyebrow={words.offlineEyebrow}
        message={words.offlineMessage}
        title={words.offlineTitle}
      />

      <MarketingErrorPanel tone="muted">
        <MarketingErrorChecklist
          lines={words.checkLines}
          title={words.checkTitle}
        />
      </MarketingErrorPanel>

      <MarketingErrorActions
        {...(onPrimaryPress ? { onPrimaryPress } : {})}
        {...(onSecondaryPress ? { onSecondaryPress } : {})}
        primary={words.reconnectAction}
        secondary={words.homeAction}
      />
    </View>
  )
}

function ExpiredPage({
  words,
  onPrimaryPress,
  onSecondaryPress,
}: ErrorPageProps) {
  return (
    <MarketingErrorPanel>
      <MarketingErrorHeading
        code={words.expiredCode}
        eyebrow={words.expiredEyebrow}
        message={words.expiredMessage}
        title={words.expiredTitle}
      />

      <MarketingErrorKeyValue
        label={words.invitationLabel}
        value={words.invitationValue}
      />

      <MarketingErrorActions
        {...(onPrimaryPress ? { onPrimaryPress } : {})}
        {...(onSecondaryPress ? { onSecondaryPress } : {})}
        primary={words.resendAction}
        secondary={words.homeAction}
      />
    </MarketingErrorPanel>
  )
}

function RateLimitedPage({
  words,
  onPrimaryPress,
  onSecondaryPress,
}: ErrorPageProps) {
  return (
    <MarketingErrorPanel tone="muted">
      <MarketingErrorHeading
        code={words.rateCode}
        eyebrow={words.rateEyebrow}
        message={words.rateMessage}
        title={words.rateTitle}
      />

      <MarketingErrorKeyValue label={words.waitLabel} value={words.waitValue} />

      <MarketingErrorActions
        {...(onPrimaryPress ? { onPrimaryPress } : {})}
        {...(onSecondaryPress ? { onSecondaryPress } : {})}
        primary={words.retryNowAction}
        secondary={words.supportAction}
      />
    </MarketingErrorPanel>
  )
}

function PaymentFailedPage({
  words,
  onPrimaryPress,
  onSecondaryPress,
}: ErrorPageProps) {
  return (
    <View style={looks.split}>
      <View style={looks.splitBody}>
        <MarketingErrorHeading
          align="left"
          eyebrow={words.paymentEyebrow}
          message={words.paymentMessage}
          title={words.paymentTitle}
        />

        <MarketingErrorActions
          align="left"
          {...(onPrimaryPress ? { onPrimaryPress } : {})}
          {...(onSecondaryPress ? { onSecondaryPress } : {})}
          primary={words.updatePaymentAction}
          secondary={words.billingAction}
        />
      </View>

      <MarketingErrorPanel>
        <Text style={looks.codeSmall}>{words.paymentCode}</Text>

        <MarketingErrorKeyValue
          label={words.invoiceLabel}
          value={words.invoiceValue}
        />
        <MarketingErrorKeyValue
          label={words.amountLabel}
          value={words.amountValue}
        />
      </MarketingErrorPanel>
    </View>
  )
}

function UnknownPage({
  words,
  onPrimaryPress,
  onSecondaryPress,
}: ErrorPageProps) {
  return (
    <View style={looks.stack}>
      <MarketingErrorHeading
        code={words.unknownCode}
        eyebrow={words.unknownEyebrow}
        message={words.unknownMessage}
        title={words.unknownTitle}
      />

      <MarketingErrorPanel tone="muted">
        <MarketingErrorKeyValue
          label={words.referenceLabel}
          value={words.referenceValue}
        />
      </MarketingErrorPanel>

      <MarketingErrorActions
        {...(onPrimaryPress ? { onPrimaryPress } : {})}
        {...(onSecondaryPress ? { onSecondaryPress } : {})}
        primary={words.reportAction}
        secondary={words.homeAction}
      />
    </View>
  )
}

export function MarketingErrorPages({
  variant,
  words,
  links,
  onPrimaryPress,
  onSecondaryPress,
  entrance = 'rise',
}: MarketingErrorPagesProps): ReactElement {
  const contentLook = pickContentLook(readErrorLayout(variant))

  return (
    <Entrance preset={entrance} style={looks.screen}>
      <MarketingErrorHeader links={links} words={words} />

      <View style={[looks.content, contentLook]}>
        {showErrorPage({
          onPrimaryPress,
          onSecondaryPress,
          words,
          variant,
        })}
      </View>

      <MarketingErrorFooter words={words} />
    </Entrance>
  )
}

const codeFontSize = 64
const lineWidth = 1
const screenMinHeight = 420

const looks = StyleSheet.create({
  screen: {
    alignSelf: 'center',
    width: '100%',
    minHeight: screenMinHeight,
    borderWidth: lineWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.background,
    overflow: 'hidden',
  },
  content: {
    width: '100%',
    flexGrow: 1,
    padding: theme.dialogPadding,
  },
  contentCentered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentSplit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.dialogPadding,
  },
  contentCard: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.secondary,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.actionGap,
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: theme.actionGap,
    borderTopWidth: lineWidth,
    borderTopColor: theme.border,
  },
  footerNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  footerLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  footerLink: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  stack: {
    width: '100%',
    alignItems: 'center',
    gap: theme.dialogGap,
  },
  heading: {
    width: '100%',
    maxWidth: 520,
    alignItems: 'center',
    gap: theme.dialogGap,
  },
  headingLeft: {
    alignItems: 'flex-start',
  },
  code: {
    color: theme.foreground,
    fontSize: codeFontSize,
    fontWeight: '700',
    lineHeight: codeFontSize,
    textAlign: 'center',
  },
  codeLeft: {
    textAlign: 'left',
  },
  codeSmall: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
  },
  codePlate: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 240,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.foreground,
  },
  codePlateText: {
    color: theme.background,
    fontSize: codeFontSize,
    fontWeight: '700',
  },
  title: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
    textAlign: 'center',
  },
  titleLeft: {
    textAlign: 'left',
  },
  message: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
    lineHeight: 24,
    textAlign: 'center',
  },
  messageLeft: {
    textAlign: 'left',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.actionGap,
  },
  actionsLeft: {
    justifyContent: 'flex-start',
  },
  panel: {
    width: '100%',
    maxWidth: 520,
    gap: theme.dialogGap,
    padding: theme.dialogPadding,
    borderWidth: lineWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.card,
  },
  panelMuted: {
    backgroundColor: theme.secondary,
  },
  split: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: theme.dialogPadding,
  },
  splitBody: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    alignItems: 'flex-start',
    gap: theme.dialogGap,
  },
  pairs: {
    width: '100%',
  },
  pair: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.actionGap,
    paddingVertical: theme.captionGap,
    borderBottomWidth: lineWidth,
    borderBottomColor: theme.border,
  },
  pairLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  pairValue: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
    textAlign: 'right',
  },
  checklist: {
    width: '100%',
    gap: theme.actionGap,
  },
  checkTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  checkLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.actionGap,
  },
  checkNumber: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  checkText: {
    flexShrink: 1,
    color: theme.foreground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  search: {
    width: '100%',
    maxWidth: 440,
    gap: theme.actionGap,
  },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  suggestion: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    textDecorationLine: 'underline',
  },
  confirmation: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})

function showFooterLink(linkName: string) {
  return (
    <Text key={linkName} style={looks.footerLink}>
      {linkName}
    </Text>
  )
}

function showCheckLine(line: string, index: number) {
  return (
    <View key={line} style={looks.checkLine}>
      <Text style={looks.checkNumber}>{index + 1}</Text>
      <Text style={looks.checkText}>{line}</Text>
    </View>
  )
}

function showSuggestion(name: string) {
  return (
    <Text key={name} style={looks.suggestion}>
      {name}
    </Text>
  )
}

function pickPanelLook(tone: ErrorPanelTone) {
  const isMuted = tone == 'muted'

  if (isMuted) {
    return looks.panelMuted
  }

  return null
}

function pickContentLook(layout: ErrorLayout) {
  switch (layout) {
    case 'centered':
      return looks.contentCentered

    case 'split':
      return looks.contentSplit

    case 'card':
      return looks.contentCard
  }
}

function showErrorPage({
  onPrimaryPress,
  onSecondaryPress,
  variant,
  words,
}: ErrorPageProps & { variant: MarketingErrorVariant }) {
  switch (variant) {
    case 'notFound':
      return (
        <NotFoundPage
          {...(onPrimaryPress ? { onPrimaryPress } : {})}
          {...(onSecondaryPress ? { onSecondaryPress } : {})}
          words={words}
        />
      )

    case 'search':
      return <SearchPage words={words} />

    case 'forbidden':
      return (
        <ForbiddenPage
          {...(onPrimaryPress ? { onPrimaryPress } : {})}
          {...(onSecondaryPress ? { onSecondaryPress } : {})}
          words={words}
        />
      )

    case 'serverError':
      return (
        <ServerErrorPage
          {...(onPrimaryPress ? { onPrimaryPress } : {})}
          {...(onSecondaryPress ? { onSecondaryPress } : {})}
          words={words}
        />
      )

    case 'maintenance':
      return (
        <MaintenancePage
          {...(onPrimaryPress ? { onPrimaryPress } : {})}
          {...(onSecondaryPress ? { onSecondaryPress } : {})}
          words={words}
        />
      )

    case 'offline':
      return (
        <OfflinePage
          {...(onPrimaryPress ? { onPrimaryPress } : {})}
          {...(onSecondaryPress ? { onSecondaryPress } : {})}
          words={words}
        />
      )

    case 'expired':
      return (
        <ExpiredPage
          {...(onPrimaryPress ? { onPrimaryPress } : {})}
          {...(onSecondaryPress ? { onSecondaryPress } : {})}
          words={words}
        />
      )

    case 'rateLimited':
      return (
        <RateLimitedPage
          {...(onPrimaryPress ? { onPrimaryPress } : {})}
          {...(onSecondaryPress ? { onSecondaryPress } : {})}
          words={words}
        />
      )

    case 'paymentFailed':
      return (
        <PaymentFailedPage
          {...(onPrimaryPress ? { onPrimaryPress } : {})}
          {...(onSecondaryPress ? { onSecondaryPress } : {})}
          words={words}
        />
      )

    case 'unknown':
      return (
        <UnknownPage
          {...(onPrimaryPress ? { onPrimaryPress } : {})}
          {...(onSecondaryPress ? { onSecondaryPress } : {})}
          words={words}
        />
      )
  }
}

export function readErrorLayout(variant: MarketingErrorVariant): ErrorLayout {
  switch (variant) {
    case 'forbidden':
    case 'paymentFailed':
      return 'split'

    case 'maintenance':
    case 'expired':
    case 'rateLimited':
      return 'card'

    case 'notFound':
    case 'search':
    case 'serverError':
    case 'offline':
    case 'unknown':
      return 'centered'
  }
}
