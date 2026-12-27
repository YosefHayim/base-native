// A language as the people who speak it write it. The button that goes on is in
// that language too, so one sees it is the right one before choosing it.
export interface LanguageName {
  code: string
  ownName: string
  englishName: string
  goOn: string
}

// The two ways to write Chinese, as a code names them: zh-Hans and zh-Hant.
export const SIMPLIFIED_CHINESE = 'Hans'
export const TRADITIONAL_CHINESE = 'Hant'

export const LANGUAGE_NAMES: readonly LanguageName[] = [
  {
    code: 'af',
    ownName: 'Afrikaans',
    englishName: 'Afrikaans',
    goOn: 'Gaan voort',
  },
  { code: 'ar', ownName: 'العربية', englishName: 'Arabic', goOn: 'متابعة' },
  {
    code: 'bg',
    ownName: 'Български',
    englishName: 'Bulgarian',
    goOn: 'Продължаване',
  },
  { code: 'bn', ownName: 'বাংলা', englishName: 'Bengali', goOn: 'চালিয়ে যান' },
  { code: 'ca', ownName: 'Català', englishName: 'Catalan', goOn: 'Continua' },
  { code: 'cs', ownName: 'Čeština', englishName: 'Czech', goOn: 'Pokračovat' },
  { code: 'da', ownName: 'Dansk', englishName: 'Danish', goOn: 'Fortsæt' },
  { code: 'de', ownName: 'Deutsch', englishName: 'German', goOn: 'Weiter' },
  {
    code: 'de-CH',
    ownName: 'Deutsch (Schweiz)',
    englishName: 'German (Switzerland)',
    goOn: 'Weiter',
  },
  { code: 'el', ownName: 'Ελληνικά', englishName: 'Greek', goOn: 'Συνέχεια' },
  { code: 'en', ownName: 'English', englishName: 'English', goOn: 'Continue' },
  {
    code: 'en-GB',
    ownName: 'English (UK)',
    englishName: 'English (UK)',
    goOn: 'Continue',
  },
  {
    code: 'en-US',
    ownName: 'English (US)',
    englishName: 'English (US)',
    goOn: 'Continue',
  },
  { code: 'es', ownName: 'Español', englishName: 'Spanish', goOn: 'Continuar' },
  {
    code: 'es-419',
    ownName: 'Español (Latinoamérica)',
    englishName: 'Spanish (Latin America)',
    goOn: 'Continuar',
  },
  {
    code: 'es-MX',
    ownName: 'Español (México)',
    englishName: 'Spanish (Mexico)',
    goOn: 'Continuar',
  },
  { code: 'et', ownName: 'Eesti', englishName: 'Estonian', goOn: 'Jätka' },
  { code: 'fa', ownName: 'فارسی', englishName: 'Persian', goOn: 'ادامه' },
  { code: 'fi', ownName: 'Suomi', englishName: 'Finnish', goOn: 'Jatka' },
  {
    code: 'fil',
    ownName: 'Filipino',
    englishName: 'Filipino',
    goOn: 'Magpatuloy',
  },
  { code: 'fr', ownName: 'Français', englishName: 'French', goOn: 'Continuer' },
  {
    code: 'fr-CA',
    ownName: 'Français (Canada)',
    englishName: 'French (Canada)',
    goOn: 'Continuer',
  },
  { code: 'he', ownName: 'עברית', englishName: 'Hebrew', goOn: 'המשך' },
  { code: 'hi', ownName: 'हिन्दी', englishName: 'Hindi', goOn: 'जारी रखें' },
  { code: 'hr', ownName: 'Hrvatski', englishName: 'Croatian', goOn: 'Nastavi' },
  { code: 'hu', ownName: 'Magyar', englishName: 'Hungarian', goOn: 'Tovább' },
  {
    code: 'id',
    ownName: 'Bahasa Indonesia',
    englishName: 'Indonesian',
    goOn: 'Lanjutkan',
  },
  { code: 'it', ownName: 'Italiano', englishName: 'Italian', goOn: 'Continua' },
  { code: 'ja', ownName: '日本語', englishName: 'Japanese', goOn: '続ける' },
  { code: 'ko', ownName: '한국어', englishName: 'Korean', goOn: '계속' },
  { code: 'lt', ownName: 'Lietuvių', englishName: 'Lithuanian', goOn: 'Tęsti' },
  { code: 'lv', ownName: 'Latviešu', englishName: 'Latvian', goOn: 'Turpināt' },
  {
    code: 'ms',
    ownName: 'Bahasa Melayu',
    englishName: 'Malay',
    goOn: 'Teruskan',
  },
  {
    code: 'nb',
    ownName: 'Norsk bokmål',
    englishName: 'Norwegian',
    goOn: 'Fortsett',
  },
  { code: 'nl', ownName: 'Nederlands', englishName: 'Dutch', goOn: 'Doorgaan' },
  { code: 'pl', ownName: 'Polski', englishName: 'Polish', goOn: 'Dalej' },
  {
    code: 'pt',
    ownName: 'Português',
    englishName: 'Portuguese',
    goOn: 'Continuar',
  },
  {
    code: 'pt-BR',
    ownName: 'Português (Brasil)',
    englishName: 'Portuguese (Brazil)',
    goOn: 'Continuar',
  },
  {
    code: 'pt-PT',
    ownName: 'Português (Portugal)',
    englishName: 'Portuguese (Portugal)',
    goOn: 'Continuar',
  },
  { code: 'ro', ownName: 'Română', englishName: 'Romanian', goOn: 'Continuă' },
  {
    code: 'ru',
    ownName: 'Русский',
    englishName: 'Russian',
    goOn: 'Продолжить',
  },
  {
    code: 'sk',
    ownName: 'Slovenčina',
    englishName: 'Slovak',
    goOn: 'Pokračovať',
  },
  {
    code: 'sl',
    ownName: 'Slovenščina',
    englishName: 'Slovenian',
    goOn: 'Nadaljuj',
  },
  { code: 'sr', ownName: 'Српски', englishName: 'Serbian', goOn: 'Настави' },
  { code: 'sv', ownName: 'Svenska', englishName: 'Swedish', goOn: 'Fortsätt' },
  { code: 'sw', ownName: 'Kiswahili', englishName: 'Swahili', goOn: 'Endelea' },
  { code: 'ta', ownName: 'தமிழ்', englishName: 'Tamil', goOn: 'தொடரவும்' },
  { code: 'th', ownName: 'ไทย', englishName: 'Thai', goOn: 'ดำเนินการต่อ' },
  { code: 'tr', ownName: 'Türkçe', englishName: 'Turkish', goOn: 'Devam et' },
  {
    code: 'uk',
    ownName: 'Українська',
    englishName: 'Ukrainian',
    goOn: 'Продовжити',
  },
  { code: 'ur', ownName: 'اردو', englishName: 'Urdu', goOn: 'جاری رکھیں' },
  {
    code: 'vi',
    ownName: 'Tiếng Việt',
    englishName: 'Vietnamese',
    goOn: 'Tiếp tục',
  },
  {
    code: 'zh-Hans',
    ownName: '简体中文',
    englishName: 'Chinese (Simplified)',
    goOn: '继续',
  },
  {
    code: 'zh-Hant',
    ownName: '繁體中文',
    englishName: 'Chinese (Traditional)',
    goOn: '繼續',
  },
]
