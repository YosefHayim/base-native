import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { Illustration } from 'touchmade/illustration'

import copy from '@/copy/illustrations.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { IllustrationsGallery } from '@/examples/illustrations/illustrations-gallery'

export function IllustrationsExamples() {
  return (
    <ExampleBoard>
      <IllustrationsGallery />

      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <ExampleCase api={copy.sizesApi} name={copy.sizesName} span="full">
          <View style={styles.sizes}>
            <Illustration entrance="none" size="sm" subject="box" />
            <Illustration entrance="none" size="md" subject="box" />
            <Illustration entrance="none" size="lg" subject="box" />
          </View>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.errorNote} title={copy.errorTitle}>
        <ExampleCase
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
        </ExampleCase>

        <ExampleCase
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
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.ownNote} title={copy.ownTitle}>
        <ExampleCase api={copy.ownIconApi} name={copy.ownIconName} span="half">
          <Illustration entrance="none" subject="box">
            <Icon
              color={design.foreground}
              height={30}
              name="calendar"
              width={30}
            />
          </Illustration>
        </ExampleCase>

        <ExampleCase
          api={copy.ownErrorApi}
          name={copy.ownErrorName}
          span="half"
        >
          <Illustration entrance="none" status="error" subject="box">
            <Icon
              color={design.destructive}
              height={30}
              name="warning"
              width={30}
            />
          </Illustration>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  sizes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 24,
  },
})
