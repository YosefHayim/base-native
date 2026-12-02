import { type SampleKind, sampleKinds } from './sample-kind'

export type DeviceKind = 'iosSimulator' | 'androidEmulator'
export type ReadingMethod = 'instruments' | 'topGfxinfo'
export type BuildType = 'release'

export interface DeviceReading {
  device: DeviceKind
  buildType: BuildType
  cpuPercent: number
  renderFrameMilliseconds: number
  method: ReadingMethod
  sampleSeconds: number
}

export interface NativeReadings {
  kind: SampleKind
  readings: readonly DeviceReading[]
}

function makeReadings(
  kind: SampleKind,
  iosCpuPercent: number,
  iosRenderFrameMilliseconds: number,
  androidCpuPercent: number,
  androidRenderFrameMilliseconds: number,
): NativeReadings {
  return {
    kind,
    readings: [
      {
        device: 'iosSimulator',
        buildType: 'release',
        cpuPercent: iosCpuPercent,
        renderFrameMilliseconds: iosRenderFrameMilliseconds,
        method: 'instruments',
        sampleSeconds: 10,
      },
      {
        device: 'androidEmulator',
        buildType: 'release',
        cpuPercent: androidCpuPercent,
        renderFrameMilliseconds: androidRenderFrameMilliseconds,
        method: 'topGfxinfo',
        sampleSeconds: 10,
      },
    ],
  }
}

export const nativeReadings: readonly NativeReadings[] = [
  makeReadings('buttons', 0, 0, 0, 0),
  makeReadings('paper', 0, 0, 0, 0),
  makeReadings('tamagui', 0, 0, 0, 0),
  makeReadings('expoUi', 0, 0, 0, 0),
  makeReadings('views', 0, 0, 0, 0),
]

export function readNativeReadings(kind: SampleKind): readonly DeviceReading[] {
  const matching = nativeReadings.find(function hasKind(entry) {
    return entry.kind == kind
  })

  return matching?.readings ?? []
}

export function hasReadingsForAllKinds(): boolean {
  return sampleKinds.every(function hasMeasuredKind(kind) {
    const readings = readNativeReadings(kind)

    return (
      readings.length == 2 &&
      readings.every(function isMeasured(reading) {
        return reading.cpuPercent > 0 && reading.renderFrameMilliseconds > 0
      })
    )
  })
}
