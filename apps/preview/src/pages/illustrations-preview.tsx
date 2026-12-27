import { design } from 'base-native/design'
import { Icon } from 'base-native/icon'
import { Illustration } from 'base-native/illustration'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/illustrations.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { IllustrationsGallery } from '@/pages/illustrations-gallery'

export function IllustrationsPreview() {
  return (
    <SampleBoard>
      <IllustrationsGallery />

      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <SampleCase api={copy.sizesApi} name={copy.sizesName} span="full">
          <View style={looks.sizes}>
            <Illustration entrance="none" size="sm" subject="box" />
            <Illustration entrance="none" size="md" subject="box" />
            <Illustration entrance="none" size="lg" subject="box" />
          </View>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.errorNote} title={copy.errorTitle}>
        <SampleCase
          api={copy.errorCardApi}
          name={copy.errorCardName}
          span="half"
        >
          <Illustration
            entrance="none"
            label={copy.errorCardName}
            status="error"
            subject="credit-card"
          />
        </SampleCase>

        <SampleCase
          api={copy.errorCloudApi}
          name={copy.errorCloudName}
          span="half"
        >
          <Illustration
            entrance="none"
            label={copy.errorCloudName}
            status="error"
            subject="cloud"
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.ownNote} title={copy.ownTitle}>
        <SampleCase api={copy.ownIconApi} name={copy.ownIconName} span="half">
          <Illustration entrance="none" subject="box">
            <Icon
              color={design.foreground}
              height={30}
              name="calendar"
              width={30}
            />
          </Illustration>
        </SampleCase>

        <SampleCase api={copy.ownErrorApi} name={copy.ownErrorName} span="half">
          <Illustration entrance="none" status="error" subject="box">
            <Icon
              color={design.destructive}
              height={30}
              name="warning"
              width={30}
            />
          </Illustration>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  sizes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 24,
  },
})
