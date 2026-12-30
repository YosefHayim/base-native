import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { ProductOptions } from 'touchmade/product-options'

import copy from '@/copy/product-options.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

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

export function ProductOptionsExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.whyNote} title={copy.whyTitle}>
        <ExampleCase api={copy.soldOutApi} name={copy.soldOutName} span="half">
          <ProductOptions
            currency="USD"
            defaultValue={{ color: 'moss', size: 'l' }}
            locale={copy.locale}
            options={linenOptions}
            variants={linenVariants}
            onTellMe={rememberWhoAsked}
          />
        </ExampleCase>
        <ExampleCase api={copy.notMadeApi} name={copy.notMadeName} span="half">
          <ProductOptions
            currency="USD"
            defaultValue={{ color: 'sand', size: 'm' }}
            locale={copy.locale}
            options={linenOptions}
            variants={waxedVariants}
          />
        </ExampleCase>
        <ExampleCase api={copy.fewApi} name={copy.fewName} span="half">
          <ProductOptions
            currency="USD"
            defaultValue={{ color: 'moss', size: 'm' }}
            locale={copy.locale}
            options={linenOptions}
            variants={waxedVariants}
          />
        </ExampleCase>
        <ExampleCase api={copy.openApi} name={copy.openName} span="half">
          <ProductOptions
            currency="USD"
            locale={copy.locale}
            options={linenOptions}
            variants={apronVariants}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <ExampleCase api={copy.cardsApi} name={copy.cardsName} span="half">
          <ProductOptions
            currency="USD"
            defaultValue={{ volume: 'medium', finish: 'matte' }}
            locale={copy.locale}
            options={mugOptions}
            variants={mugVariants}
          />
        </ExampleCase>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <View style={styles.hebrew}>
            <DirectionProvider direction="rtl">
              <ProductOptions
                currency="ILS"
                defaultValue={{ color: 'moss', volume: 'medium' }}
                words={copy.hebrewLabels}
                locale="he-IL"
                options={copy.hebrewOptions}
                variants={hebrewVariants}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function rememberWhoAsked() {}

const styles = StyleSheet.create({
  hebrew: {
    width: '100%',
  },
})
