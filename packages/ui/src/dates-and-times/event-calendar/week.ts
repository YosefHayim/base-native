import type { Language, WeekStart } from '../../design/language'

// Taken from the Unicode week data. Every other country starts on Monday.
const COUNTRIES_FROM_SUNDAY =
  'AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN IS JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW'
const COUNTRIES_FROM_SATURDAY = 'AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY'

const sundayCountries = new Set(COUNTRIES_FROM_SUNDAY.split(' '))
const saturdayCountries = new Set(COUNTRIES_FROM_SATURDAY.split(' '))

// The country in en-GB is GB. A language alone, such as en, has none.
function readCountry(locale: string): string | undefined {
  const [, ...partsAfterLanguage] = locale.split('-')

  return partsAfterLanguage.find(function isCountry(part) {
    return part.length == 2
  })
}

export function readCountryWeekStart(locale: string): WeekStart | null {
  const country = readCountry(locale)

  if (country == null) {
    return null
  }

  if (sundayCountries.has(country.toUpperCase())) {
    return 'sunday'
  }

  if (saturdayCountries.has(country.toUpperCase())) {
    return 'saturday'
  }

  return 'monday'
}

// What the app chose wins over the country of its language.
export function pickWeekStart(
  { choices, weekStartsOn }: Language,
  wantedStart: WeekStart | undefined,
): WeekStart {
  if (wantedStart != null) {
    return wantedStart
  }

  if (choices.weekStartsOn != null || choices.locale == null) {
    return weekStartsOn
  }

  return readCountryWeekStart(choices.locale) ?? weekStartsOn
}
