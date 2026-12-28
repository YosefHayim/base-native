import { Icon } from 'touchmade/icon'

const risingHearts = [
  'first',
  'second',
  'third',
  'fourth',
  'fifth',
  'sixth',
  'seventh',
]

// The OK button gives way to one heart, and seven small ones rise out of it.
// Where each of them flies is written in consent.css.
export function RisingHearts() {
  return (
    <div aria-hidden className="consent-hearts">
      {risingHearts.map(function showHeart(name) {
        return (
          <span className="consent-rising-heart" key={name}>
            <Icon color="currentColor" height={24} name="heart" width={24} />
          </span>
        )
      })}
      <span className="consent-staying-heart">
        <Icon color="currentColor" height={24} name="heart" width={24} />
      </span>
    </div>
  )
}
