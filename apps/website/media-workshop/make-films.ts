// Draws the films of the website, picture by picture, and joins them with ffmpeg.
//
//   node make-films.ts <folder with the wav files> [film ...]
//   node make-films.ts --still <folder for the pictures> <film> <second ...>
//
// The scenes are ours: films.glsl draws them, films-choreography.ts moves them.

import { Buffer } from 'node:buffer'
import { spawn, spawnSync } from 'node:child_process'
import { once } from 'node:events'
import { mkdirSync, readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

import {
  directMarbleFilm,
  directSeaFilm,
  directSnowFilm,
  directTrainFilm,
  type FilmPlaces,
} from './films-choreography.ts'

interface Film {
  number: number
  size: [width: number, height: number]
  seconds: number
  posterSecond: number
  quality: number
  direct(time: number): FilmPlaces
}

// One picture of a film, as the browser is asked to draw it.
interface PictureOrder {
  filmNumber: number
  time: number
  places: FilmPlaces
}

declare global {
  interface Window {
    drawPicture(order: PictureOrder): string | undefined
  }
}

const PICTURES_PER_SECOND = 30
const mediaFolder = fileURLToPath(new URL('../public/media/', import.meta.url))
const scenes = readFileSync(new URL('./films.glsl', import.meta.url), 'utf8')

const films: Record<string, Film> = {
  marble: {
    number: 0,
    size: [960, 540],
    seconds: 15,
    posterSecond: 8.3,
    quality: 25,
    direct: directMarbleFilm,
  },
  sea: {
    number: 1,
    size: [540, 960],
    seconds: 8,
    posterSecond: 0,
    quality: 27,
    direct: directSeaFilm,
  },
  train: {
    number: 2,
    size: [540, 960],
    seconds: 8,
    posterSecond: 0,
    quality: 28,
    direct: directTrainFilm,
  },
  snow: {
    number: 3,
    size: [540, 960],
    seconds: 8,
    posterSecond: 0,
    quality: 28,
    direct: directSnowFilm,
  },
}

// Runs in the browser.
function prepareCanvas({
  width,
  height,
  fragmentSource,
}: {
  width: number
  height: number
  fragmentSource: string
}) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true })

  if (gl == null) {
    throw new Error('This browser cannot draw with WebGL 2.')
  }

  const program = gl.createProgram()
  const vertexSource = `#version 300 es
    in vec2 corner;
    void main() { gl_Position = vec4(corner, 0.0, 1.0); }`
  const shaderSources: [kind: number, source: string][] = [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ]

  for (const [kind, source] of shaderSources) {
    const shader = gl.createShader(kind)

    if (shader == null) {
      throw new Error('This browser could not make a shader.')
    }

    gl.shaderSource(shader, source)
    gl.compileShader(shader)

    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS) == false) {
      throw new Error(String(gl.getShaderInfoLog(shader)))
    }

    gl.attachShader(program, shader)
  }

  gl.linkProgram(program)

  if (gl.getProgramParameter(program, gl.LINK_STATUS) == false) {
    throw new Error(String(gl.getProgramInfoLog(program)))
  }

  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  )
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  window.drawPicture = function drawPicture({ filmNumber, time, places }) {
    gl.uniform2f(gl.getUniformLocation(program, 'pictureSize'), width, height)
    gl.uniform1i(gl.getUniformLocation(program, 'film'), filmNumber)
    gl.uniform1f(gl.getUniformLocation(program, 'time'), time)

    for (const [name, place] of Object.entries(places)) {
      const target = gl.getUniformLocation(program, name)

      if (Array.isArray(place)) {
        gl.uniform3f(target, ...place)
      } else {
        gl.uniform1f(target, place)
      }
    }

    gl.drawArrays(gl.TRIANGLES, 0, 3)

    return canvas.toDataURL('image/png').split(',')[1]
  }
}

function findFilm(filmName: string) {
  const film = films[filmName]

  if (film == null) {
    throw new Error(`There is no film called ${filmName}.`)
  }

  return film
}

async function openStudio(film: Film) {
  const browser = await chromium.launch({
    args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
  })
  const page = await browser.newPage()
  const [width, height] = film.size

  await page.evaluate(prepareCanvas, { width, height, fragmentSource: scenes })

  async function draw(time: number) {
    const places = film.direct(time)
    const picture = await page.evaluate(
      function drawInBrowser(order) {
        return window.drawPicture(order)
      },
      { filmNumber: film.number, time, places },
    )

    if (picture == null) {
      throw new Error('The browser drew no picture.')
    }

    return Buffer.from(picture, 'base64')
  }

  return { browser, draw }
}

function runFfmpeg(options: string[]) {
  const run = spawnSync('ffmpeg', ['-v', 'error', '-y', ...options], {
    stdio: ['ignore', 'inherit', 'inherit'],
  })

  if (run.status != 0) {
    throw new Error('ffmpeg could not finish')
  }
}

async function drawStills([folder, filmName, ...seconds]: string[]) {
  if (folder == null || filmName == null) {
    throw new Error('Say a folder for the pictures and the name of a film.')
  }

  const film = findFilm(filmName)
  const { browser, draw } = await openStudio(film)

  for (const second of seconds) {
    const picture = await draw(Number(second))
    const target = `${folder}/${filmName}-${second}.png`

    runStillWriter(picture, target)
  }

  await browser.close()
}

function runStillWriter(picture: Buffer, target: string) {
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', '-', target], {
    input: picture,
  })
}

async function makeFilm(filmName: string, waveFolder: string) {
  const film = findFilm(filmName)
  const target = `${mediaFolder}${filmName}.mp4`
  const { browser, draw } = await openStudio(film)
  const joiner = spawn(
    'ffmpeg',
    [
      ...['-v', 'error', '-y'],
      ...['-f', 'image2pipe', '-c:v', 'png'],
      ...['-framerate', String(PICTURES_PER_SECOND), '-i', '-'],
      ...['-i', `${waveFolder}/film-${filmName}.wav`],
      ...['-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100'],
      ...['-c:a', 'aac', '-b:a', '96k'],
      ...['-c:v', 'libx264', '-preset', 'veryslow', '-profile:v', 'high'],
      ...['-crf', String(film.quality), '-pix_fmt', 'yuv420p'],
      ...['-color_primaries', 'bt709', '-color_trc', 'bt709'],
      ...['-colorspace', 'bt709', '-vf', 'scale=out_color_matrix=bt709'],
      ...['-t', String(film.seconds), '-map_metadata', '-1'],
      ...['-movflags', '+faststart', target],
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  )

  for (const pictureNumber of Array(
    film.seconds * PICTURES_PER_SECOND,
  ).keys()) {
    const picture = await draw(pictureNumber / PICTURES_PER_SECOND)

    if (joiner.stdin.write(picture) == false) {
      await once(joiner.stdin, 'drain')
    }
  }

  joiner.stdin.end()
  await once(joiner, 'close')
  await browser.close()

  runFfmpeg([
    ...['-ss', String(film.posterSecond), '-i', target],
    ...['-frames:v', '1', '-q:v', '5', `${mediaFolder}${filmName}.jpg`],
  ])

  console.log(filmName, Math.round(statSync(target).size / 1000), 'KB')
}

const [first, ...others] = process.argv.slice(2)

if (first == '--still') {
  await drawStills(others)
} else {
  if (first == null) {
    throw new Error('Say which folder holds the wav files.')
  }

  mkdirSync(mediaFolder, { recursive: true })

  let wantedFilms = others

  if (wantedFilms.length == 0) {
    wantedFilms = Object.keys(films)
  }

  for (const filmName of wantedFilms) {
    await makeFilm(filmName, first)
  }
}
