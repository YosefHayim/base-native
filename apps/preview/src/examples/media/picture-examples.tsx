import { StyleSheet, View } from 'react-native'
import { Picture } from 'touchmade/picture'

import copy from '@/copy/picture.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import {
  drawMissingPhoto,
  drawStillPhoto,
  drawWaitingPhoto,
  HUT_PHOTO,
  LAKE_PHOTO,
  STARS_PHOTO,
  WALK_PHOTO,
} from './picture-photos'
import { WALK_PREVIEW } from './picture-previews'

export function PictureExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.focusNote} title={copy.focusTitle}>
        <ExampleCase api={copy.tallApi} name={copy.tallName} span="third">
          <Picture
            focus={copy.walkFocus}
            label={copy.walkLabel}
            renderImage={drawStillPhoto}
            source={WALK_PHOTO}
            style={styles.tall}
          />
        </ExampleCase>

        <ExampleCase api={copy.wideApi} name={copy.wideName} span="third">
          <Picture
            focus={copy.walkFocus}
            label={copy.walkLabel}
            ratio={2.4}
            renderImage={drawStillPhoto}
            source={WALK_PHOTO}
          />
        </ExampleCase>

        <ExampleCase api={copy.closeApi} name={copy.closeName} span="third">
          <Picture
            focus={copy.walkFocus}
            label={copy.walkLabel}
            renderImage={drawStillPhoto}
            source={WALK_PHOTO}
            style={styles.square}
            zoom={2.2}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.loadNote} title={copy.loadTitle}>
        <ExampleCase api={copy.blurApi} name={copy.blurName} span="third">
          <Picture
            label={copy.walkLabel}
            preview={WALK_PREVIEW}
            renderImage={drawWaitingPhoto}
            source={WALK_PHOTO}
          />
        </ExampleCase>

        <ExampleCase api={copy.colorApi} name={copy.colorName} span="third">
          <Picture
            label={copy.walkLabel}
            previewColor={copy.previewColor}
            renderImage={drawWaitingPhoto}
            source={WALK_PHOTO}
          />
        </ExampleCase>

        <ExampleCase api={copy.plainApi} name={copy.plainName} span="third">
          <Picture
            label={copy.walkLabel}
            renderImage={drawWaitingPhoto}
            source={WALK_PHOTO}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.brokenNote} title={copy.brokenTitle}>
        <ExampleCase api={copy.brokenApi} name={copy.brokenName} span="half">
          <Picture
            label={copy.walkLabel}
            renderImage={drawMissingPhoto}
            source={WALK_PHOTO}
          />
        </ExampleCase>

        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <View style={styles.row}>
            <Picture
              label={copy.lakeLabel}
              renderImage={drawStillPhoto}
              source={LAKE_PHOTO}
              style={styles.small}
            />
            <Picture
              label={copy.starsLabel}
              renderImage={drawMissingPhoto}
              source={STARS_PHOTO}
              style={styles.small}
            />
            <Picture
              label={copy.hutLabel}
              renderImage={drawStillPhoto}
              source={HUT_PHOTO}
              style={styles.small}
            />
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  tall: {
    width: 132,
    height: 200,
  },
  square: {
    width: 200,
    height: 200,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  small: {
    width: 72,
    height: 72,
  },
})
