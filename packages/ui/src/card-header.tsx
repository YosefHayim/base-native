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
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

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
  onPressPrimary?: () => void
  onPressSecondary?: () => void
  onSelectMenuAction?: (actionId: string) => void
}

interface HeaderButton {
  id: string
  label: string
  onPress: () => void
  variant: 'primary' | 'secondary'
}

function ignorePress() {}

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
      onPress={button.onPress}
      size="small"
      variant={button.variant}
    />
  )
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
  onPressPrimary = ignorePress,
  onPressSecondary = ignorePress,
  onSelectMenuAction = ignorePress,
}: CardHeaderProps) {
  const looks = useLooks(describeLooks)
  const shownPicture = showPicture(picture)

  function showMenuAction(action: CardHeaderMenuAction) {
    function selectAction() {
      onSelectMenuAction(action.id)
    }

    return (
      <DropdownMenuItem key={action.id} onSelect={selectAction}>
        {action.label}
      </DropdownMenuItem>
    )
  }

  const headerButtons: readonly HeaderButton[] = [
    {
      id: 'secondary',
      label: secondaryLabel,
      onPress: onPressSecondary,
      variant: 'secondary',
    },
    {
      id: 'primary',
      label: primaryLabel,
      onPress: onPressPrimary,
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
// With less room than this, the buttons wrap below instead of squeezing text.
const identityComfortWidth = 280

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    fill: {
      width: '100%',
    },
    header: {
      alignSelf: 'stretch',
      flexDirection: 'row',
      flexWrap: 'wrap',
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
      flexBasis: identityComfortWidth,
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

  return looks
}

prepareLooks(describeLooks)
