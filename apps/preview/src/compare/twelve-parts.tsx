import { writeWithNumbers } from './comparison'
import { LivePart } from './live-part'
import words from './words.json'

const { parts } = words

interface ReplacedLibrary {
  name: keyof typeof parts.names
  otherPackage: string
  height: number
}

// In columns of about the same height.
export const columnsOfParts: ReplacedLibrary[][] = [
  [
    { name: 'calendar', otherPackage: 'react-native-calendars', height: 300 },
    { name: 'qr-code', otherPackage: 'react-native-qrcode-svg', height: 300 },
    {
      name: 'slider',
      otherPackage: '@react-native-community/slider',
      height: 200,
    },
    {
      name: 'select',
      otherPackage: 'react-native-element-dropdown',
      height: 200,
    },
  ],
  [
    {
      name: 'reorder-list',
      otherPackage: 'react-native-draggable-flatlist',
      height: 300,
    },
    {
      name: 'signature-pad',
      otherPackage: 'react-native-signature-canvas',
      height: 200,
    },
    { name: 'rating', otherPackage: 'react-native-ratings', height: 200 },
    { name: 'sheet', otherPackage: '@gorhom/bottom-sheet', height: 100 },
  ],
  [
    { name: 'chart', otherPackage: 'victory-native', height: 300 },
    { name: 'toast', otherPackage: 'react-native-toast-message', height: 200 },
    {
      name: 'carousel',
      otherPackage: 'react-native-reanimated-carousel',
      height: 200,
    },
    {
      name: 'input-otp',
      otherPackage: 'react-native-confirmation-code-field',
      height: 200,
    },
  ],
]

export function TwelveParts() {
  return (
    <section>
      <h2>{parts.title}</h2>
      <p className="compare-line">{parts.line}</p>

      <div id="compare-parts">
        {columnsOfParts.map(function showColumn(column) {
          return (
            <div className="compare-column" key={column[0]?.name}>
              {column.map(showPart)}
            </div>
          )
        })}
      </div>

      <dl id="compare-sum">
        <div>
          <dt>{parts.twelveAdd}</dt>
          <dd>{writeWithNumbers(parts.twelvePackages)}</dd>
        </div>
        <div data-ours="true">
          <dt>{parts.oursAdds}</dt>
          <dd>{writeWithNumbers(parts.ourPackages)}</dd>
        </div>
      </dl>
    </section>
  )
}

function showPart({ name, otherPackage, height }: ReplacedLibrary) {
  return (
    <figure key={name}>
      <div className="compare-part">
        <LivePart height={height} name={name} />
      </div>
      <figcaption>
        <strong>{parts.names[name]}</strong>
        <span>{parts.insteadOf.replace('{package}', otherPackage)}</span>
      </figcaption>
    </figure>
  )
}
