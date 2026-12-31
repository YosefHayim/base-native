import { StyleSheet, View } from 'react-native'
import { TOUCH_SIDE } from '../design/design'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Announcement } from '../device/announcement'
import { scrollsUpAndDown } from '../device/web-touches'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { PlacesMapButtons } from './places-map-buttons'
import { PlacesMapCard } from './places-map-card'
import { PlacesMapCredit } from './places-map-credit'
import { PlacesMapHint } from './places-map-hint'
import { PlacesMapLayer } from './places-map-layer'
import { PlacesMapList } from './places-map-list'
import {
  MapKeyTarget,
  MapListButton,
  type PlacesMapProps,
  usePlacesMap,
} from './places-map-parts'

export type { MapPoint } from './location-picker-points'
export type { MapPlace } from './places-map-groups'
export type { MapView } from './places-map-parts'
export type { MapTiles } from './places-map-tiles'

export function PlacesMap(settings: PlacesMapProps) {
  const { tiles, renderPlace, style, entrance } = settings
  const styles = useStyles(createStyles)
  const { words, mapRef, listButtonRef, stageHandlers, chosenPlace, ...map } =
    usePlacesMap(settings, { buttonSide: TOUCH_SIDE, edge: EDGE })

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <View
        {...stageHandlers}
        ref={mapRef}
        style={[styles.map, scrollsUpAndDown]}
      >
        <MapKeyTarget
          label={words.map}
          onKeyDown={map.handleKeyDown}
          style={styles.keyTarget}
        />

        {map.isMeasured && <PlacesMapLayer {...map.layer} />}
      </View>

      {map.showsFingerHint && <PlacesMapHint words={words.useTwoFingers} />}

      <View pointerEvents="box-none" style={styles.top}>
        <View pointerEvents="box-none" style={styles.topStart}>
          <MapListButton
            isOpen={map.isListOpen}
            onPress={map.handleListPress}
            buttonRef={listButtonRef}
            style={styles.listButton}
            pressedStyle={styles.pressed}
          >
            <Text style={styles.listWords}>{map.viewTitle}</Text>
          </MapListButton>

          {map.isMyPlaceMissing && (
            <View style={styles.problem}>
              <Text style={styles.problemWords}>{words.myPlaceFailed}</Text>
            </View>
          )}
        </View>

        {map.areButtonsFree && <PlacesMapButtons {...map.buttons} />}
      </View>

      <View pointerEvents="box-none" style={styles.bottom}>
        {tiles != null && <PlacesMapCredit tiles={tiles} />}

        {map.isListOpen && (
          <PlacesMapList
            chosenId={map.chosenId}
            closeLabel={words.close}
            onChoose={map.handleListChoose}
            onClose={map.handleListClose}
            places={map.listedPlaces}
            showAll={map.showAll}
            showMoreLabel={words.showMore}
            title={map.listTitle}
          />
        )}

        {map.isListOpen == false && chosenPlace != null && (
          <PlacesMapCard
            closeLabel={words.close}
            onClose={map.handleCardClose}
            place={chosenPlace}
          >
            {renderPlace?.(chosenPlace)}
          </PlacesMapCard>
        )}
      </View>

      <Announcement words={map.news} />
    </Entrance>
  )
}

const DEFAULT_HEIGHT = 440
const EDGE = 10

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
      height: DEFAULT_HEIGHT,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    map: {
      ...StyleSheet.absoluteFill,
      overflow: 'hidden',
      userSelect: 'none',
    },
    keyTarget: {
      ...StyleSheet.absoluteFill,
      zIndex: 1,
      pointerEvents: 'none',
      borderRadius: design.radiusExtraLarge,
      outlineOffset: -4,
    },
    top: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: EDGE,
      padding: EDGE,
    },
    topStart: {
      flexShrink: 1,
      alignItems: 'flex-start',
      gap: 6,
    },
    listButton: {
      minHeight: TOUCH_SIDE,
      justifyContent: 'center',
      paddingHorizontal: 14,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      boxShadow: design.panelShadow,
    },
    pressed: {
      backgroundColor: design.accent,
    },
    listWords: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
    problem: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    problemWords: {
      color: design.destructiveInk,
      fontSize: 13,
      fontWeight: '500',
    },
    // From here down it is free for the credit, the list and the card.
    bottom: {
      position: 'absolute',
      top: TOUCH_SIDE + EDGE * 2,
      bottom: 0,
      start: 0,
      end: 0,
      alignItems: 'flex-start',
      justifyContent: 'flex-end',
      gap: 6,
      padding: EDGE,
    },
  })

  return styles
}

prepareStyles(createStyles)
