// The one setting that swaps every film for the running part. Write here the
// address of the demo host once it is set up. It is a separate address, so no
// paid code is ever part of this website.
export const LIVE_DEMO_HOST = ''

const FILM_FOLDER = '/media/pricing'

export function readFilmAddresses(slug: string) {
  return {
    film: `${FILM_FOLDER}/${slug}.mp4`,
    poster: `${FILM_FOLDER}/${slug}.webp`,
    phoneFilm: `${FILM_FOLDER}/${slug}-phone.mp4`,
    phonePoster: `${FILM_FOLDER}/${slug}-phone.webp`,
    liveDemo: `${LIVE_DEMO_HOST}/c/${slug}`,
  }
}
