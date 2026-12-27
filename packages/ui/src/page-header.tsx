import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import { Avatar, AvatarFallback, AvatarImage } from './avatar'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from './breadcrumb'
import { Button } from './button'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { Text } from './text'

export type PageHeaderLayout =
  | 'simple'
  | 'avatar'
  | 'banner'
  | 'bannerAvatar'
  | 'bannerCentered'
  | 'bannerAvatarCentered'

interface PageHeaderCrumb {
  id: string
  label: string
}

interface PageHeaderPicture {
  fallbackLetters: string
  imageAddress: string
  imageLabel: string
}

interface PageHeaderProps {
  crumbs: readonly PageHeaderCrumb[]
  layout: PageHeaderLayout
  picture: PageHeaderPicture | null
  primaryLabel: string
  secondaryLabel: string
  style?: StyleProp<ViewStyle>
  description: string
  title: string
  entrance?: EntrancePreset
  onPrimaryPress?: () => void
  onSecondaryPress?: () => void
}

interface PageHeaderButton {
  id: string
  label: string
  onPress: () => void
  variant: 'primary' | 'secondary'
}

function ignorePress() {}

interface PageHeaderCopy {
  isCentered: boolean
  supporting: string
  title: string
}

interface PageHeaderParts {
  buttons: readonly PageHeaderButton[]
  isCentered: boolean
  picture: ReactNode
  supporting: string
  title: string
}

function showLeadingCrumb(crumb: PageHeaderCrumb) {
  return (
    <BreadcrumbItem key={crumb.id}>
      <BreadcrumbLink>{crumb.label}</BreadcrumbLink>
      <BreadcrumbSeparator />
    </BreadcrumbItem>
  )
}

function showCurrentCrumb(crumb: PageHeaderCrumb | null) {
  const isCurrentMissing = crumb == null

  if (isCurrentMissing) {
    return null
  }

  return (
    <BreadcrumbItem>
      <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
    </BreadcrumbItem>
  )
}

function showCrumbs(
  crumbs: readonly PageHeaderCrumb[],
  isCentered: boolean,
  looks: Looks,
) {
  const leadingCrumbs = listLeadingCrumbs(crumbs)
  const currentCrumb = readCurrentCrumb(crumbs)
  const listLook = pickCrumbListLook(isCentered, looks)

  return (
    <Breadcrumb>
      <BreadcrumbList style={listLook}>
        {leadingCrumbs.map(showLeadingCrumb)}
        {showCurrentCrumb(currentCrumb)}
      </BreadcrumbList>
    </Breadcrumb>
  )
}

function showBanner(showsBanner: boolean, looks: Looks) {
  if (showsBanner) {
    return <View style={looks.banner} />
  }

  return null
}

function showAvatar(picture: PageHeaderPicture | null, showsAvatar: boolean) {
  const isPictureMissing = picture == null

  if (isPictureMissing) {
    return null
  }

  const isAvatarHidden = showsAvatar == false

  if (isAvatarHidden) {
    return null
  }

  return (
    <Avatar size="lg">
      <AvatarImage alt={picture.imageLabel} src={picture.imageAddress} />
      <AvatarFallback>{picture.fallbackLetters}</AvatarFallback>
    </Avatar>
  )
}

function showHeaderButton(button: PageHeaderButton) {
  return (
    <Button
      key={button.id}
      label={button.label}
      onPress={button.onPress}
      variant={button.variant}
    />
  )
}

function showCopy(copyBlock: PageHeaderCopy, looks: Looks) {
  const titleLook = pickLineLook(looks.title, copyBlock.isCentered, looks)
  const supportingLook = pickLineLook(
    looks.supporting,
    copyBlock.isCentered,
    looks,
  )
  const blockLook = pickTitleBlockLook(copyBlock.isCentered, looks)

  return (
    <View style={blockLook}>
      <Text accessibilityRole="header" style={titleLook}>
        {copyBlock.title}
      </Text>

      <Text style={supportingLook}>{copyBlock.supporting}</Text>
    </View>
  )
}

function showActions(buttons: readonly PageHeaderButton[], looks: Looks) {
  return <View style={looks.actions}>{buttons.map(showHeaderButton)}</View>
}

function showBesideOrCentered(parts: PageHeaderParts, looks: Looks) {
  const shownCopy = showCopy(
    {
      isCentered: parts.isCentered,
      supporting: parts.supporting,
      title: parts.title,
    },
    looks,
  )

  const shownActions = showActions(parts.buttons, looks)

  const isCentered = parts.isCentered

  if (isCentered) {
    return (
      <View style={looks.centeredColumn}>
        {parts.picture}

        {shownCopy}

        {shownActions}
      </View>
    )
  }

  return (
    <View style={looks.beside}>
      <View style={looks.identity}>
        {parts.picture}

        {shownCopy}
      </View>

      {shownActions}
    </View>
  )
}

export function PageHeader({
  crumbs,
  layout,
  picture,
  primaryLabel,
  secondaryLabel,
  style,
  description,
  title,
  entrance,
  onPrimaryPress = ignorePress,
  onSecondaryPress = ignorePress,
}: PageHeaderProps) {
  const looks = useLooks(describeLooks)
  const showsBanner = layoutShowsBanner(layout)
  const showsAvatar = layoutShowsAvatar(layout)
  const isCentered = layoutIsCentered(layout)

  const shownBanner = showBanner(showsBanner, looks)
  const shownAvatar = showAvatar(picture, showsAvatar)
  const shownCrumbs = showCrumbs(crumbs, isCentered, looks)

  const headerButtons: readonly PageHeaderButton[] = [
    {
      id: 'secondary',
      label: secondaryLabel,
      onPress: onSecondaryPress,
      variant: 'secondary',
    },
    {
      id: 'primary',
      label: primaryLabel,
      onPress: onPrimaryPress,
      variant: 'primary',
    },
  ]

  const shownHeader = showBesideOrCentered(
    {
      buttons: headerButtons,
      isCentered,
      picture: shownAvatar,
      supporting: description,
      title,
    },
    looks,
  )

  return (
    <Entrance preset={entrance} style={looks.header}>
      <View style={style}>
        {shownBanner}

        <View style={looks.panel}>
          {shownCrumbs}

          {shownHeader}
        </View>
      </View>
    </Entrance>
  )
}

const bannerBandHeight = 160
const headerBorderWidth = 1
const headerFill = 1
// With less room than this, the buttons wrap below instead of squeezing text.
const identityComfortWidth = 280

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    header: {
      alignSelf: 'stretch',
      width: '100%',
      borderBottomWidth: headerBorderWidth,
      borderBottomColor: design.border,
      backgroundColor: design.background,
    },
    banner: {
      height: bannerBandHeight,
      width: '100%',
      backgroundColor: design.secondary,
    },
    panel: {
      gap: design.dialogGap,
      padding: design.dialogPadding,
    },
    crumbListCentered: {
      justifyContent: 'center',
    },
    beside: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.dialogGap,
      width: '100%',
    },
    identity: {
      flexDirection: 'row',
      alignItems: 'center',
      flexGrow: headerFill,
      flexShrink: headerFill,
      flexBasis: identityComfortWidth,
      gap: design.dialogGap,
    },
    titleBlock: {
      flexGrow: headerFill,
      flexShrink: headerFill,
      gap: design.captionGap,
    },
    titleBlockCentered: {
      alignSelf: 'stretch',
      gap: design.captionGap,
    },
    centeredColumn: {
      alignItems: 'center',
      gap: design.dialogGap,
      width: '100%',
    },
    // On a phone a row wraps only when a second child may shrink as well.
    actions: {
      flexShrink: headerFill,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: design.actionGap,
    },
    title: {
      color: design.foreground,
      fontSize: design.pageTitleSize,
      fontWeight: '600',
    },
    centeredLine: {
      textAlign: 'center',
    },
    supporting: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function layoutShowsBanner(layout: PageHeaderLayout): boolean {
  switch (layout) {
    case 'banner':
      return true

    case 'bannerAvatar':
      return true

    case 'bannerCentered':
      return true

    case 'bannerAvatarCentered':
      return true

    case 'simple':
      return false

    case 'avatar':
      return false
  }
}

function layoutShowsAvatar(layout: PageHeaderLayout): boolean {
  switch (layout) {
    case 'avatar':
      return true

    case 'bannerAvatar':
      return true

    case 'bannerAvatarCentered':
      return true

    case 'simple':
      return false

    case 'banner':
      return false

    case 'bannerCentered':
      return false
  }
}

function layoutIsCentered(layout: PageHeaderLayout): boolean {
  switch (layout) {
    case 'bannerCentered':
      return true

    case 'bannerAvatarCentered':
      return true

    case 'simple':
      return false

    case 'avatar':
      return false

    case 'banner':
      return false

    case 'bannerAvatar':
      return false
  }
}

function listLeadingCrumbs(
  crumbs: readonly PageHeaderCrumb[],
): readonly PageHeaderCrumb[] {
  const lastIndex = crumbs.length - 1

  const hasNoLeadingCrumb = lastIndex <= 0

  if (hasNoLeadingCrumb) {
    return []
  }

  return crumbs.slice(0, lastIndex)
}

function readCurrentCrumb(
  crumbs: readonly PageHeaderCrumb[],
): PageHeaderCrumb | null {
  const lastIndex = crumbs.length - 1
  const currentCrumb = crumbs[lastIndex]

  const isCurrentMissing = currentCrumb == null

  if (isCurrentMissing) {
    return null
  }

  return currentCrumb
}

function pickCrumbListLook(isCentered: boolean, looks: Looks) {
  if (isCentered) {
    return looks.crumbListCentered
  }

  return null
}

function pickLineLook(
  lineLook: StyleProp<TextStyle>,
  isCentered: boolean,
  looks: Looks,
) {
  if (isCentered) {
    return [lineLook, looks.centeredLine]
  }

  return lineLook
}

function pickTitleBlockLook(isCentered: boolean, looks: Looks) {
  if (isCentered) {
    return looks.titleBlockCentered
  }

  return looks.titleBlock
}

prepareLooks(describeLooks)
