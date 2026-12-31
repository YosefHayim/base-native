import { Pressable, StyleSheet, View } from 'react-native'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Icon, type IconName } from '../../icons/icon/icon'
import { FlyingPicture } from '../../media/flying-picture/flying-picture'
import { Avatar, AvatarImage, pickAvatarSize } from '../../people/avatar/avatar'
import { Text } from '../../words-and-labels/text/text'
import { type ConversationBarProps, useConversationBar } from './parts'

// The way back, who you write with, and the calls.
export function ConversationBar(settings: ConversationBarProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const bar = useConversationBar(settings)
  const { person, onBack, onOpenPerson, onCall, onVideoCall } = settings

  return (
    <View style={[styles.bar, settings.style]}>
      {onBack != null && (
        <BarButton
          icon={bar.backArrow}
          label={bar.words.back}
          onPress={onBack}
        />
      )}

      <Pressable
        accessibilityRole="button"
        disabled={onOpenPerson == null}
        style={styles.person}
        onPress={onOpenPerson}
      >
        <View aria-hidden={true}>
          <FlyingPicture
            id={settings.flyingPictureId}
            side={pickAvatarSize('lg', design)}
          >
            <Avatar
              blinks={false}
              drawing={bar.drawing}
              entrance="none"
              name={person.name}
              person={person.person}
              size="lg"
              {...(bar.presence != null && { presence: bar.presence })}
            >
              {person.photo != null && <AvatarImage src={person.photo} />}
            </Avatar>
          </FlyingPicture>
        </View>
        <View style={styles.personWords}>
          <Text numberOfLines={1} style={styles.personName}>
            {person.name}
          </Text>
          {bar.line != null && (
            <Text numberOfLines={1} style={styles.personLine}>
              {bar.line}
            </Text>
          )}
        </View>
      </Pressable>

      {onCall != null && (
        <BarButton icon="phone" label={bar.words.call} onPress={onCall} />
      )}
      {onVideoCall != null && (
        <BarButton
          icon="video"
          label={bar.words.videoCall}
          onPress={onVideoCall}
        />
      )}
    </View>
  )
}

interface BarButtonProps {
  icon: IconName
  label: string
  onPress: () => void
}

function BarButton({ icon, label, onPress }: BarButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={styles.barButton}
      onPress={onPress}
    >
      <Icon color={design.foreground} height={24} name={icon} width={24} />
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    bar: {
      minHeight: 60,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    barButton: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: TOUCH_SIDE / 2,
    },
    person: {
      flex: 1,
      minWidth: 0,
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 4,
    },
    personWords: {
      flexShrink: 1,
      minWidth: 0,
    },
    personName: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 21,
    },
    personLine: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
  })

  return styles
}

prepareStyles(createStyles)
