import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from '../../buttons/button/button'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Entrance } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { Breadcrumb } from '../breadcrumb/breadcrumb'
import type { HeaderPlaces, PageHeaderAction } from './bar'
import {
  FoldingPage,
  type PageHeaderProps,
  pickAction,
  useFolding,
  useMeasuredPlaces,
} from './parts'

export {
  type PageHeaderScroll,
  PageHeaderTop,
  usePageHeaderScroll,
} from './parts'

export function PageHeader(header: PageHeaderProps) {
  const {
    title,
    description,
    picture,
    crumbs = [],
    onCrumbPress,
    primaryLabel,
    onPrimaryPress,
    secondaryLabel,
    onSecondaryPress,
    children,
    scroll,
    topInset = 0,
    style,
    entrance,
  } = header
  const styles = useStyles(createStyles)
  const folding = useFolding(scroll)
  const hasTrail = crumbs.length > 1
  const primaryAction = pickAction(primaryLabel, onPrimaryPress)
  const secondaryAction = pickAction(secondaryLabel, onSecondaryPress)

  const topWords = {
    title,
    description,
    primaryAction,
    secondaryAction,
  }

  // Without a page under it, the header stands still.
  if (children == null) {
    let stillPadding = PAGE_PADDING

    if (hasTrail) {
      stillPadding = BAR_GAP
    }

    return (
      <Entrance preset={entrance} style={[styles.still, style]}>
        {hasTrail && (
          <Breadcrumb
            crumbs={crumbs}
            entrance="none"
            onCrumbPress={onCrumbPress ?? function ignorePress() {}}
            style={styles.trail}
          />
        )}
        <HeaderTop {...topWords} paddingTop={stillPadding} picture={picture} />
      </Entrance>
    )
  }

  const barHeight = BAR_HEIGHT + topInset
  let paddingTop = topInset + PAGE_PADDING

  if (hasTrail) {
    paddingTop = barHeight + BAR_GAP
  }

  return (
    <FoldingPage
      header={header}
      folding={folding}
      barHeight={barHeight}
      primaryAction={primaryAction}
      frameStyle={[styles.frame, style]}
      pageStyle={styles.page}
      top={
        <HeaderTop
          {...topWords}
          isPictureGone={folding.isPictureTravelling}
          onMeasure={folding.setPlaces}
          paddingTop={paddingTop}
          picture={picture}
        />
      }
    />
  )
}

interface HeaderTopProps {
  title: string
  description: string | undefined
  picture: ReactNode
  primaryAction: PageHeaderAction | null
  secondaryAction: PageHeaderAction | null
  paddingTop: number
  // The picture on its way to the bar is drawn over the page, not in it.
  isPictureGone?: boolean
  onMeasure?: (places: HeaderPlaces) => void
}

// A phone shows the picture above the words. With more room they stand side by
// side, and nobody has to choose a layout for that.
function HeaderTop({
  title,
  description,
  picture,
  primaryAction,
  secondaryAction,
  paddingTop,
  isPictureGone = false,
  onMeasure,
}: HeaderTopProps) {
  const styles = useStyles(createStyles)
  const hasPicture = picture != null
  const hasActions = primaryAction != null || secondaryAction != null
  const { rememberPicture, rememberWords, rememberTitle } = useMeasuredPlaces(
    hasPicture,
    onMeasure,
  )

  return (
    <View style={[styles.top, { paddingTop }]}>
      {hasPicture && (
        <View onLayout={rememberPicture} style={styles.picturePlace}>
          {isPictureGone == false && (
            <View style={styles.picture}>{picture}</View>
          )}
        </View>
      )}

      <View onLayout={rememberWords} style={styles.words}>
        <Text
          accessibilityRole="header"
          onLayout={rememberTitle}
          style={styles.title}
        >
          {title}
        </Text>

        {description != null && (
          <Text style={styles.description}>{description}</Text>
        )}

        {hasActions && (
          <View style={styles.actions}>
            {primaryAction != null && (
              <Button
                entrance="none"
                label={primaryAction.label}
                onPress={primaryAction.onPress}
                size="lg"
                style={styles.mainAction}
              />
            )}
            {secondaryAction != null && (
              <Button
                entrance="none"
                label={secondaryAction.label}
                onPress={secondaryAction.onPress}
                size="lg"
                variant="secondary"
              />
            )}
          </View>
        )}
      </View>
    </View>
  )
}

const BAR_HEIGHT = 52
const BAR_GAP = 8
const PAGE_PADDING = 20
const PICTURE_SHAPE = 16 / 10
// With less room than both together, the words go under the picture.
const LEAST_PICTURE_WIDTH = 240
const LEAST_WORDS_WIDTH = 280
// Beside the picture, the words take nearly all the room that is left.
const WORDS_GROW = 6

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    still: {
      alignSelf: 'stretch',
      backgroundColor: design.background,
    },
    trail: {
      marginTop: BAR_GAP,
      marginHorizontal: PAGE_PADDING,
    },
    // Fills its place, and still listens to a height in your own style.
    frame: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 'auto',
      overflow: 'hidden',
      backgroundColor: design.background,
    },
    page: {
      flex: 1,
    },
    top: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: 28,
      rowGap: 20,
      paddingHorizontal: PAGE_PADDING,
      paddingBottom: 24,
    },
    picturePlace: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: LEAST_PICTURE_WIDTH,
      aspectRatio: PICTURE_SHAPE,
    },
    picture: {
      flex: 1,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    words: {
      flexGrow: WORDS_GROW,
      flexShrink: 1,
      flexBasis: LEAST_WORDS_WIDTH,
      minWidth: 0,
    },
    title: {
      color: design.foreground,
      fontSize: design.pageTitleSize,
      fontWeight: '700',
      letterSpacing: -0.7,
      lineHeight: design.pageTitleSize * 1.15,
    },
    description: {
      marginTop: 6,
      color: design.mutedForeground,
      fontSize: design.bodySize,
      lineHeight: design.bodySize * 1.45,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: design.actionGap,
      marginTop: 18,
    },
    mainAction: {
      flexGrow: 1,
      maxWidth: 320,
    },
  })

  return styles
}

prepareStyles(createStyles)
