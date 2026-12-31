import filmNames from './film-names.json'

// The one setting that swaps every film for the running part. Write here the
// address of the demo host once it is set up. It is a separate address, so no
// paid code is ever part of this website.
export const LIVE_DEMO_HOST = ''

const FILM_FOLDER = '/media/pricing'

// The files carry a hash of their content. See scripts/name-films.mjs.
const contentNames: Record<string, string> = filmNames

export function readFilmAddresses(slug: string) {
  return {
    film: `${FILM_FOLDER}/${contentNames[`${slug}.mp4`]}`,
    poster: `${FILM_FOLDER}/${contentNames[`${slug}.webp`]}`,
    phoneFilm: `${FILM_FOLDER}/${contentNames[`${slug}-phone.mp4`]}`,
    phonePoster: `${FILM_FOLDER}/${contentNames[`${slug}-phone.webp`]}`,
    liveDemo: `${LIVE_DEMO_HOST}/c/${slug}`,
  }
}
