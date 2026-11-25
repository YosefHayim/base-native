import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Avatar, AvatarFallback, AvatarImage } from './avatar'
import { Badge } from './badge'
import { Button } from './button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './dropdown-menu'
import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

interface CardHeaderMenuAction {
  id: string
  label: string
}

interface CardHeaderPicture {
  fallbackLetters: string
  imageAddress: string
  imageLabel: string
}

interface CardHeaderProps {
  badgeLabel: string
  menuActions: readonly CardHeaderMenuAction[]
  overflowLabel: string
  picture: CardHeaderPicture | null
  primaryLabel: string
  secondaryLabel: string
  style?: StyleProp<ViewStyle>
  supporting: string
  title: string
  entrance?: EntrancePreset
}

interface HeaderButton {
  id: string
  label: string
  variant: 'primary' | 'secondary'
}

function showPicture(picture: CardHeaderPicture | null) {
  const isPictureMissing = picture == null

  if (isPictureMissing) {
    return null
  }

  return (
    <Avatar size="lg">
      <AvatarImage alt={picture.imageLabel} src={picture.imageAddress} />
      <AvatarFallback>{picture.fallbackLetters}</AvatarFallback>
    </Avatar>
  )
}

function showHeaderButton(button: HeaderButton) {
  return (
    <Button
      key={button.id}
      label={button.label}
      size="small"
      variant={button.variant}
    />
  )
}

function showMenuAction(action: CardHeaderMenuAction) {
  return <DropdownMenuItem key={action.id}>{action.label}</DropdownMenuItem>
}

export function CardHeader({
  badgeLabel,
  menuActions,
  overflowLabel,
  picture,
  primaryLabel,
  secondaryLabel,
  style,
  supporting,
  title,
  entrance = 'rise',
}: CardHeaderProps) {
  const shownPicture = showPicture(picture)

  const headerButtons: readonly HeaderButton[] = [
    {
      id: 'secondary',
      label: secondaryLabel,
      variant: 'secondary',
    },
    {
      id: 'primary',
      label: primaryLabel,
      variant: 'primary',
    },
  ]

  return (
    <Entrance preset={entrance} style={looks.fill}>
      <View style={[looks.header, style]}>
        <View style={looks.identity}>
          {shownPicture}

          <View style={looks.copyBlock}>
            <View style={looks.titleRow}>
              <Text style={looks.title}>{title}</Text>
              <Badge variant="secondary">{badgeLabel}</Badge>
            </View>

            <Text style={looks.supporting}>{supporting}</Text>
          </View>
        </View>

        <View style={looks.actions}>
          {headerButtons.map(showHeaderButton)}

          <DropdownMenu>
            <DropdownMenuTrigger style={looks.overflow}>
              <Text style={looks.overflowLabel}>{overflowLabel}</Text>
            </DropdownMenuTrigger>

            <DropdownMenuContent>
              {menuActions.map(showMenuAction)}
            </DropdownMenuContent>
          </DropdownMenu>
        </View>
      </View>
    </Entrance>
  )
}

const headerBorderWidth = 1
const headerTextFlex = 1

const looks = StyleSheet.create({
  fill: {
    width: '100%',
  },
  header: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.dialogGap,
    width: '100%',
    padding: theme.dialogPadding,
    borderWidth: headerBorderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.card,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    flexGrow: headerTextFlex,
    flexShrink: headerTextFlex,
    gap: theme.dialogGap,
  },
  copyBlock: {
    flexGrow: headerTextFlex,
    flexShrink: headerTextFlex,
    gap: theme.captionGap,
  },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  title: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  supporting: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  overflow: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: theme.controlHeightSmall,
    minHeight: theme.controlHeightSmall,
    paddingHorizontal: theme.actionGap,
    borderRadius: theme.radiusMedium,
  },
  overflowLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
