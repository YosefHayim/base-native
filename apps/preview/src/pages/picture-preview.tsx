import { StyleSheet, View } from 'react-native'
import { Picture } from 'touchmade/picture'

import copy from '@/copy/picture.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

export function PicturePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.focusNote} title={copy.focusTitle}>
        <SampleCase api={copy.tallApi} name={copy.tallName} span="third">
          <Picture
            focus={copy.walkFocus}
            label={copy.walkLabel}
            renderImage={drawStillPhoto}
            source={WALK_PHOTO}
            style={looks.tall}
          />
        </SampleCase>

        <SampleCase api={copy.wideApi} name={copy.wideName} span="third">
          <Picture
            focus={copy.walkFocus}
            label={copy.walkLabel}
            ratio={2.4}
            renderImage={drawStillPhoto}
            source={WALK_PHOTO}
          />
        </SampleCase>

        <SampleCase api={copy.closeApi} name={copy.closeName} span="third">
          <Picture
            focus={copy.walkFocus}
            label={copy.walkLabel}
            renderImage={drawStillPhoto}
            source={WALK_PHOTO}
            style={looks.square}
            zoom={2.2}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.loadNote} title={copy.loadTitle}>
        <SampleCase api={copy.blurApi} name={copy.blurName} span="third">
          <Picture
            label={copy.walkLabel}
            preview={WALK_PREVIEW}
            renderImage={drawWaitingPhoto}
            source={WALK_PHOTO}
          />
        </SampleCase>

        <SampleCase api={copy.colorApi} name={copy.colorName} span="third">
          <Picture
            label={copy.walkLabel}
            previewColor={copy.previewColor}
            renderImage={drawWaitingPhoto}
            source={WALK_PHOTO}
          />
        </SampleCase>

        <SampleCase api={copy.plainApi} name={copy.plainName} span="third">
          <Picture
            label={copy.walkLabel}
            renderImage={drawWaitingPhoto}
            source={WALK_PHOTO}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.brokenNote} title={copy.brokenTitle}>
        <SampleCase api={copy.brokenApi} name={copy.brokenName} span="half">
          <Picture
            label={copy.walkLabel}
            renderImage={drawMissingPhoto}
            source={WALK_PHOTO}
          />
        </SampleCase>

        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <View style={looks.row}>
            <Picture
              label={copy.lakeLabel}
              renderImage={drawStillPhoto}
              source={LAKE_PHOTO}
              style={looks.small}
            />
            <Picture
              label={copy.starsLabel}
              renderImage={drawMissingPhoto}
              source={STARS_PHOTO}
              style={looks.small}
            />
            <Picture
              label={copy.hutLabel}
              renderImage={drawStillPhoto}
              source={HUT_PHOTO}
              style={looks.small}
            />
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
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
