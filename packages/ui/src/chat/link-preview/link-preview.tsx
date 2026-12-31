import { StyleSheet, View } from 'react-native'

import { drawInsideRing } from '../../design/inside-ring'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Skeleton } from '../../feedback/skeleton/skeleton'
import { CloseIcon } from '../../icons/single/close-glyph'
import { LinkIcon } from '../../icons/single/link-glyph'
import { Text } from '../../words-and-labels/text/text'
import { Fold } from '../swipe-reply/fold'
import {
  LinkPreviewBox,
  LinkPreviewPress,
  type LinkPreviewProps,
  LinkPreviewRemove,
  PreviewPicture,
  useLinkPreview,
} from './parts'

export type { LinkPreviewLayout } from './parts'

export function LinkPreview(settings: LinkPreviewProps) {
  const {
    title,
    description,
    picture,
    layout = 'wide',
    busy = false,
    onRemove,
    style,
    entrance,
  } = settings
  const styles = useStyles(createStyles)
  const design = useDesign()
  const preview = useLinkPreview(settings)
  const { siteName, hasPicture } = preview
  const isWide = layout == 'wide'
  const isCrossOnPicture = isWide && hasPicture

  return (
    <LinkPreviewBox entrance={entrance} style={[styles.card, style]}>
      <LinkPreviewPress preview={preview} style={styles.pressArea}>
        {isWide && (
          <View style={styles.underTheRing}>
            <Fold open={hasPicture}>
              <View style={styles.widePicture}>
                <PreviewPicture
                  picture={picture}
                  preview={preview}
                  style={styles.photo}
                />
              </View>
            </Fold>
          </View>
        )}

        <View style={styles.row}>
          <View style={styles.words}>
            <View style={styles.site}>
              <LinkIcon color={design.mutedForeground} width={14} />
              <Text numberOfLines={1} style={styles.siteName}>
                {siteName}
              </Text>
            </View>

            {busy && <LoadingLines />}

            {busy == false && title != null && (
              <Text numberOfLines={2} style={styles.title}>
                {title}
              </Text>
            )}

            {busy == false && description != null && (
              <Text numberOfLines={pickMostLines(isWide)} style={styles.line}>
                {description}
              </Text>
            )}
          </View>

          {isWide == false && hasPicture && (
            <View style={styles.smallPicture}>
              <PreviewPicture
                picture={picture}
                preview={preview}
                style={styles.photo}
              />
            </View>
          )}

          {onRemove != null && isCrossOnPicture == false && (
            <View style={styles.removeRoom} />
          )}
        </View>
      </LinkPreviewPress>

      {onRemove != null && (
        <LinkPreviewRemove
          onPress={onRemove}
          preview={preview}
          style={styles.remove}
        >
          <View style={styles.removeCircle}>
            <CloseIcon color={design.foreground} width={16} />
          </View>
        </LinkPreviewRemove>
      )}
    </LinkPreviewBox>
  )
}

// As high as the title and the line that take its place.
function LoadingLines() {
  const styles = useStyles(createStyles)

  return (
    <>
      <View style={styles.loadingTitle}>
        <Skeleton entrance="none" style={styles.loadingLong} />
      </View>
      <View style={styles.loadingLine}>
        <Skeleton entrance="none" style={styles.loadingShort} />
      </View>
    </>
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
