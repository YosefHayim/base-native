import { type ReactNode, useState } from 'react'
import {
  Image,
  Linking,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { Text } from '../design/text'
import { Skeleton } from '../feedback/skeleton'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { CloseMark } from '../icons/marks'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { canOpenAddress, readSiteName } from './link-preview-address'
import { Fold } from './swipe-reply-fold'

export type LinkPreviewLayout = 'wide' | 'small'

interface LinkPreviewProps {
  url: string
  title?: string
  description?: string
  // The address of a picture, or a picture the app draws itself.
  picture?: ReactNode
  layout?: LinkPreviewLayout
  loading?: boolean
  onPress?: (url: string) => void
  onRemove?: () => void
  removeLabel?: string
  loadingLabel?: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface LinkPreviewWords {
  removePreview: string
  loadingPreview: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    linkPreview: LinkPreviewWords
  }
}

const englishWords = {
  // Only heard, with a screen reader.
  removePreview: 'Remove the preview',
  loadingPreview: 'Loading the preview',
}

export function LinkPreview({
  url,
  title,
  description,
  picture,
  layout = 'wide',
  loading = false,
  onPress,
  onRemove,
  removeLabel,
  loadingLabel,
  style,
  entrance,
}: LinkPreviewProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('linkPreview', englishWords, {
    removePreview: removeLabel,
    loadingPreview: loadingLabel,
  })
  const design = useDesign()
  const [failedPicture, setFailedPicture] = useState<ReactNode>(null)

  const siteName = readSiteName(url)
  const isWide = layout == 'wide'
  const hasPicture =
    loading == false && picture != null && picture != failedPicture
  const isPressable = onPress != null || canOpenAddress(url)

  function forgetPicture() {
    setFailedPicture(picture)
  }

  function openLink() {
    if (onPress != null) {
      onPress(url)
      return
    }

    Linking.openURL(url)
  }

  let spokenLabel = siteName

  if (title != null) {
    spokenLabel = `${title}, ${siteName}`
  }

  if (loading) {
    spokenLabel = `${words.loadingPreview}, ${siteName}`
  }

  const isCrossOnPicture = isWide && hasPicture

  // In a browser it is a true link, so it can be copied or opened in a new tab.
  let press: object = { onPress: openLink }

  if (Platform.OS == 'web' && onPress == null) {
    press = { href: url, hrefAttrs: { rel: 'noreferrer', target: 'blank' } }
  }

  return (
    <Entrance preset={entrance} style={[looks.card, style]}>
      <Pressable
        accessibilityLabel={spokenLabel}
        accessibilityRole="link"
        accessibilityState={{ busy: loading }}
        disabled={isPressable == false}
        style={looks.pressArea}
        {...(isPressable && press)}
      >
        {isWide && (
          <View style={looks.underTheRing}>
            <Fold open={hasPicture}>
              <View style={looks.widePicture}>
                <PreviewPicture onFail={forgetPicture} picture={picture} />
              </View>
            </Fold>
          </View>
        )}

        <View style={looks.row}>
          <View style={looks.words}>
            <View style={looks.site}>
              <Icon color={design.mutedForeground} name="link" width={14} />
              <Text numberOfLines={1} style={looks.siteName}>
                {siteName}
              </Text>
            </View>

            {loading && <LoadingLines />}

            {loading == false && title != null && (
              <Text numberOfLines={2} style={looks.title}>
                {title}
              </Text>
            )}

            {loading == false && description != null && (
              <Text numberOfLines={pickMostLines(isWide)} style={looks.line}>
                {description}
              </Text>
            )}
          </View>

          {isWide == false && hasPicture && (
            <View style={looks.smallPicture}>
              <PreviewPicture onFail={forgetPicture} picture={picture} />
            </View>
          )}

          {onRemove != null && isCrossOnPicture == false && (
            <View style={looks.removeRoom} />
          )}
        </View>
      </Pressable>

      {onRemove != null && (
        <Pressable
          accessibilityLabel={words.removePreview}
          accessibilityRole="button"
          onPress={onRemove}
          style={looks.remove}
        >
          <View style={looks.removeCircle}>
            <CloseMark color={design.foreground} />
          </View>
        </Pressable>
      )}
    </Entrance>
  )
}

// As high as the title and the line that take its place.
function LoadingLines() {
  const looks = useLooks(describeLooks)

  return (
    <>
      <View style={looks.loadingTitle}>
        <Skeleton entrance="none" style={looks.loadingLong} />
      </View>
      <View style={looks.loadingLine}>
        <Skeleton entrance="none" style={looks.loadingShort} />
      </View>
    </>
  )
}

interface PreviewPictureProps {
  picture: ReactNode
  onFail: () => void
}

function PreviewPicture({ picture, onFail }: PreviewPictureProps) {
  const looks = useLooks(describeLooks)

  if (typeof picture != 'string') {
    return picture
  }

  return (
    <Image
      aria-hidden={true}
      onError={onFail}
      resizeMode="cover"
      source={{ uri: picture }}
      style={looks.photo}
    />
  )
}

function pickMostLines(isWide: boolean): number {
  if (isWide) {
    return 2
  }

  return 1
}

const WIDE_PICTURE_RATIO = 1.91
const SMALL_PICTURE_SIZE = 64
const TITLE_LINE = 20
const DESCRIPTION_LINE = 18

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    card: {
      width: '100%',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    pressArea: {
      width: '100%',
      // The card cuts off what stands outside of it, and cuts its corners.
      borderRadius: design.radiusPanel,
      ...drawInsideRing(design.radiusPanel),
    },
    // The picture would hide the ring of the keys otherwise.
    underTheRing: {
      width: '100%',
      zIndex: -1,
    },
    widePicture: {
      width: '100%',
      aspectRatio: WIDE_PICTURE_RATIO,
      overflow: 'hidden',
      backgroundColor: design.secondary,
    },
    smallPicture: {
      width: SMALL_PICTURE_SIZE,
      height: SMALL_PICTURE_SIZE,
      overflow: 'hidden',
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    photo: {
      width: '100%',
      height: '100%',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 12,
    },
    words: {
      flex: 1,
      minWidth: 0,
      alignItems: 'flex-start',
      gap: 2,
    },
    site: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    siteName: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 12,
      lineHeight: DESCRIPTION_LINE,
    },
    title: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: TITLE_LINE,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: DESCRIPTION_LINE,
    },
    loadingTitle: {
      width: '100%',
      height: TITLE_LINE,
      justifyContent: 'center',
    },
    loadingLine: {
      width: '100%',
      height: DESCRIPTION_LINE,
      justifyContent: 'center',
    },
    loadingLong: {
      width: '78%',
      height: 11,
    },
    loadingShort: {
      width: '52%',
      height: 9,
    },
    removeRoom: {
      width: 24,
    },
    remove: {
      position: 'absolute',
      top: 0,
      end: 0,
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    // Its own ground, so the cross is seen on every picture.
    removeCircle: {
      width: 26,
      height: 26,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 13,
      backgroundColor: design.secondary,
    },
  })

  return looks
}

prepareLooks(describeLooks)
