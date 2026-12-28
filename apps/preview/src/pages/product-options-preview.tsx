import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { ProductOptions } from 'touchmade/product-options'

import copy from '@/copy/product-options.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import {
  apronOptions,
  apronVariants,
  hebrewVariants,
  linenVariants,
  mugOptions,
  mugVariants,
  waxedVariants,
} from './product-options-shop'

const [colorOption, sizeOption] = apronOptions

const linenOptions = [colorOption, sizeOption].flatMap(
  function leaveOutPicture(option) {
    if (option == null) {
      return []
    }

    const values = option.values.map(function keepWords(value) {
      return { ...value, picture: null }
    })

    return [{ ...option, values }]
  },
)

export function ProductOptionsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.whyNote} title={copy.whyTitle}>
        <SampleCase api={copy.soldOutApi} name={copy.soldOutName} span="half">
          <ProductOptions
            currency="USD"
            defaultValue={{ color: 'moss', size: 'l' }}
            locale={copy.locale}
            options={linenOptions}
            variants={linenVariants}
            onTellMe={rememberWhoAsked}
          />
        </SampleCase>
        <SampleCase api={copy.notMadeApi} name={copy.notMadeName} span="half">
          <ProductOptions
            currency="USD"
            defaultValue={{ color: 'sand', size: 'm' }}
            locale={copy.locale}
            options={linenOptions}
            variants={waxedVariants}
          />
        </SampleCase>
        <SampleCase api={copy.fewApi} name={copy.fewName} span="half">
          <ProductOptions
            currency="USD"
            defaultValue={{ color: 'moss', size: 'm' }}
            locale={copy.locale}
            options={linenOptions}
            variants={waxedVariants}
          />
        </SampleCase>
        <SampleCase api={copy.openApi} name={copy.openName} span="half">
          <ProductOptions
            currency="USD"
            locale={copy.locale}
            options={linenOptions}
            variants={apronVariants}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <SampleCase api={copy.cardsApi} name={copy.cardsName} span="half">
          <ProductOptions
            currency="USD"
            defaultValue={{ volume: 'medium', finish: 'matte' }}
            locale={copy.locale}
            options={mugOptions}
            variants={mugVariants}
          />
        </SampleCase>
        <SampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={looks.hebrew}>
            <DirectionProvider direction="rtl">
              <ProductOptions
                currency="ILS"
                defaultValue={{ color: 'moss', volume: 'medium' }}
                labels={copy.hebrewLabels}
                locale="he-IL"
                options={copy.hebrewOptions}
                variants={hebrewVariants}
              />
            </DirectionProvider>
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function rememberWhoAsked() {}

const looks = StyleSheet.create({
  hebrew: {
    width: '100%',
  },
})
