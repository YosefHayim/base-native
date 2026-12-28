import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import { docsColors, pickCodeFont } from '@/docs/docs-colors'

const longCode = [
  "import { Slider } from 'touchmade/slider'",
  '',
  'export function MonthlySaving() {',
  '  const [euros, setEuros] = useState<readonly number[]>([100])',
  '',
  '  return (',
  '    <Slider describeValue={sayEuros} label="How much do you save each month?" max={300} min={50} step={10} value={euros} onValueChange={setEuros} />',
  '  )',
  '}',
]

const cities = [
  'Amsterdam',
  'Athens',
  'Barcelona',
  'Copenhagen',
  'Dublin',
  'Edinburgh',
  'Helsinki',
  'Lisbon',
  'Ljubljana',
  'Madrid',
  'Oslo',
  'Porto',
  'Prague',
  'Reykjavik',
  'Rome',
  'Stockholm',
  'Vienna',
]

// A code box and an open menu, to try the same scrollbar on. Only for this
// test page.
export function ScrollBoard() {
  return (
    <View style={looks.board}>
      <View style={looks.code}>
        <div data-scrolls="sideways">
          <pre style={codeLook}>{longCode.join('\n')}</pre>
        </div>
      </View>

      <View style={looks.menu}>
        <div data-scrolls="down" style={menuLook}>
          {cities.map(function showCity(city) {
            return (
              <View key={city} style={looks.city}>
                <Text style={looks.cityName}>{city}</Text>
              </View>
            )
          })}
        </div>
      </View>
    </View>
  )
}

const codeLook = {
  width: 'max-content',
  margin: 0,
  padding: '20px 20px 12px',
  color: design.foreground,
  font: `13px/21px ${pickCodeFont()}`,
}

const menuLook = { height: 248, padding: 6, paddingInlineEnd: 0 }

const looks = StyleSheet.create({
  board: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 24,
  },
  code: {
    width: 520,
    flexShrink: 1,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
  },
  menu: {
    width: 220,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
    boxShadow: docsColors.floatShadow,
  },
  city: {
    width: 200,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  cityName: {
    color: design.foreground,
    fontSize: 14,
    lineHeight: 20,
  },
})
