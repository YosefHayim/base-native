import { type StyleProp, View, type ViewStyle } from 'react-native'
import Svg, { Rect } from 'react-native-svg'
import { useDesign } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'

export type QrCodeSize = 'sm' | 'md' | 'lg' | 'xl'

interface QrCodeProps {
  text: string
  size?: QrCodeSize
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface QrCell {
  key: string
  x: number
  y: number
}

export function QrCode({ size = 'md', text, style, entrance }: QrCodeProps) {
  const design = useDesign()
  const side = readQrCodeSide(size)
  const modules = readQrModules(text)
  const drawnModules = modules.side + QUIET_MODULES * 2
  const cells: QrCell[] = []

  for (let y = 0; y < modules.dark.length; y += 1) {
    const line = modules.dark[y]
    const isLineMissing = line == null

    if (isLineMissing) {
      continue
    }

    for (let x = 0; x < line.length; x += 1) {
      const isDark = line[x] == true

      if (isDark == false) {
        continue
      }

      cells.push({
        key: `${x}-${y}`,
        x: x + QUIET_MODULES,
        y: y + QUIET_MODULES,
      })
    }
  }

  const codeLook = {
    backgroundColor: design.qrPlate,
    borderRadius: design.radiusMedium,
    height: side,
    width: side,
  }

  return (
    <Entrance preset={entrance} style={[codeLook, style]}>
      <View style={codeLook}>
        <Svg
          height={side}
          viewBox={`0 0 ${drawnModules} ${drawnModules}`}
          width={side}
        >
          {cells.map(function showQrCell(cell) {
            return (
              <Rect
                key={cell.key}
                fill={design.qrInk}
                height={1}
                width={1}
                x={cell.x}
                y={cell.y}
              />
            )
          })}
        </Svg>
      </View>
    </Entrance>
  )
}

// A camera finds the code by the empty edge around it, this many squares wide.
export const QUIET_MODULES = 4

export function readQrCodeSide(size: QrCodeSize): number {
  switch (size) {
    case 'sm':
      return 96

    case 'md':
      return 128

    case 'lg':
      return 160

    case 'xl':
      return 192
  }
}

interface QrModules {
  side: number
  dark: readonly (readonly boolean[])[]
}

type QrMask = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7

interface QrGrid {
  modules: boolean[][]
  marks: boolean[][]
}

interface ModuleSpot {
  x: number
  y: number
  isDark: boolean
}

const qrMasks: readonly QrMask[] = [0, 1, 2, 3, 4, 5, 6, 7]
const UTF8_CONTINUATION = 0x80
const UTF8_PAYLOAD_MASK = 0x3f

function readOctet(octets: readonly number[], index: number): number {
  const found = octets[index]
  const isMissing = found == null

  if (isMissing) {
    throw new Error('qr octet index is outside the list')
  }

  return found
}

function readCell(
  grid: readonly (readonly boolean[])[],
  x: number,
  y: number,
): boolean {
  const line = grid[y]
  const isLineMissing = line == null

  if (isLineMissing) {
    throw new Error('qr line is outside the symbol')
  }

  const cell = line[x]
  const isCellMissing = cell == null

  if (isCellMissing) {
    throw new Error('qr column is outside the symbol')
  }

  return cell
}

function writeCell(grid: boolean[][], spot: ModuleSpot) {
  const line = grid[spot.y]
  const isLineMissing = line == null

  if (isLineMissing) {
    throw new Error('qr line is outside the symbol')
  }

  line[spot.x] = spot.isDark
}

function writeFunctionModule(grid: QrGrid, spot: ModuleSpot) {
  writeCell(grid.modules, spot)
  writeCell(grid.marks, { isDark: true, x: spot.x, y: spot.y })
}

function createGrid(side: number, filled: boolean): boolean[][] {
  const lines: boolean[][] = []

  for (let y = 0; y < side; y += 1) {
    const line: boolean[] = []

    for (let x = 0; x < side; x += 1) {
      line.push(filled)
    }

    lines.push(line)
  }

  return lines
}

function freezeLine(line: boolean[]): readonly boolean[] {
  return line.slice()
}

function freezeModules(modules: boolean[][]): readonly (readonly boolean[])[] {
  return modules.map(freezeLine)
}

function copyLine(line: boolean[]): boolean[] {
  return line.slice()
}

function copyGrid(grid: QrGrid): QrGrid {
  return {
    marks: grid.marks,
    modules: grid.modules.map(copyLine),
  }
}

function readVersionTable(table: readonly number[], version: number): number {
  const found = readOctet(table, version)
  const isIllegal = found < 0

  if (isIllegal) {
    throw new Error('qr version is outside the table')
  }

  return found
}

function readRawModuleCount(version: number): number {
  let count = (16 * version + 128) * version + 64
  const hasAlignment = version >= 2

  if (hasAlignment) {
    const alignmentCount = Math.floor(version / 7) + 2

    count -= (25 * alignmentCount - 10) * alignmentCount - 55

    const hasVersionInfo = version >= 7

    if (hasVersionInfo) {
      const versionInfoModules = 36

      count -= versionInfoModules
    }
  }

  return count
}

function readMessageCodewordCount(version: number): number {
  const byteWidth = 8
  const rawCodewords = Math.floor(readRawModuleCount(version) / byteWidth)
  const eccPerBlock = readVersionTable(mediumEccPerBlock, version)
  const blockCount = readVersionTable(mediumBlockCount, version)

  return rawCodewords - eccPerBlock * blockCount
}

function readCountBitLength(version: number): number {
  const smallCountBits = 8
  const largeCountBits = 16
  const isSmall = version <= 9

  if (isSmall) {
    return smallCountBits
  }

  return largeCountBits
}

function readFits(octetCount: number, version: number): boolean {
  const capacity = readMessageCodewordCount(version)
  const modeBitCount = 4
  const headerBits = modeBitCount + readCountBitLength(version)
  const octetBitCount = 8
  const neededBits = headerBits + octetCount * octetBitCount
  const capacityBits = capacity * octetBitCount

  return neededBits <= capacityBits
}

function readVersion(octetCount: number): number {
  const maxVersion = 40

  for (let version = 1; version <= maxVersion; version += 1) {
    const isFit = readFits(octetCount, version)

    if (isFit) {
      return version
    }
  }

  throw new Error('qr text is too long')
}

function readSymbolOctets(code: number): number[] {
  const isAscii = code < UTF8_CONTINUATION

  if (isAscii) {
    return [code]
  }

  const isTwoBytes = code < 0x800

  if (isTwoBytes) {
    const lead = 0xc0 | (code >> 6)
    const tail = UTF8_CONTINUATION | (code & UTF8_PAYLOAD_MASK)

    return [lead, tail]
  }

  const isThreeBytes = code < 0x10000

  if (isThreeBytes) {
    const lead = 0xe0 | (code >> 12)
    const middle = UTF8_CONTINUATION | ((code >> 6) & UTF8_PAYLOAD_MASK)
    const tail = UTF8_CONTINUATION | (code & UTF8_PAYLOAD_MASK)

    return [lead, middle, tail]
  }

  const lead = 0xf0 | (code >> 18)
  const high = UTF8_CONTINUATION | ((code >> 12) & UTF8_PAYLOAD_MASK)
  const middle = UTF8_CONTINUATION | ((code >> 6) & UTF8_PAYLOAD_MASK)
  const tail = UTF8_CONTINUATION | (code & UTF8_PAYLOAD_MASK)

  return [lead, high, middle, tail]
}

function readUtf8Octets(text: string): number[] {
  const octets: number[] = []

  for (const symbol of text) {
    const code = symbol.codePointAt(0)
    const isCodeMissing = code == null

    if (isCodeMissing) {
      continue
    }

    const symbolOctets = readSymbolOctets(code)

    for (const octet of symbolOctets) {
      octets.push(octet)
    }
  }

  return octets
}

function multiplyOctets(left: number, right: number): number {
  let product = 0
  const lastBit = 7
  const fieldPolynomial = 0x11d
  const octetMask = 0xff

  for (let bit = lastBit; bit >= 0; bit -= 1) {
    const overflow = product >>> 7

    product = (product << 1) ^ (overflow * fieldPolynomial)

    const rightBit = (right >>> bit) & 1

    product ^= rightBit * left
  }

  return product & octetMask
}

function readZeroOctet(): number {
  return 0
}

function readErrorDivisor(degree: number): number[] {
  const coefficients: number[] = []
  const leadingPad = degree - 1

  for (let index = 0; index < leadingPad; index += 1) {
    coefficients.push(0)
  }

  coefficients.push(1)

  let root = 1
  const fieldGenerator = 0x02

  for (let step = 0; step < degree; step += 1) {
    for (let index = 0; index < coefficients.length; index += 1) {
      const current = readOctet(coefficients, index)

      coefficients[index] = multiplyOctets(current, root)

      const hasNext = index + 1 < coefficients.length

      if (hasNext) {
        const next = readOctet(coefficients, index + 1)
        const updated = readOctet(coefficients, index)

        coefficients[index] = updated ^ next
      }
    }

    root = multiplyOctets(root, fieldGenerator)
  }

  return coefficients
}

function readErrorRemainder(
  message: readonly number[],
  divisor: readonly number[],
): number[] {
  const remainder = divisor.map(readZeroOctet)

  for (const octet of message) {
    const lead = remainder.shift()
    const isLeadMissing = lead == null

    if (isLeadMissing) {
      throw new Error('qr remainder is empty')
    }

    const factor = octet ^ lead

    remainder.push(0)

    for (let index = 0; index < divisor.length; index += 1) {
      const coefficient = readOctet(divisor, index)
      const current = readOctet(remainder, index)

      remainder[index] = current ^ multiplyOctets(coefficient, factor)
    }
  }

  return remainder
}

interface SkippedPad {
  blockIndex: number
  index: number
  shortBlockCount: number
  shortMessageLength: number
}

function readIsSkippedPad(pad: SkippedPad): boolean {
  const isPadColumn = pad.index == pad.shortMessageLength

  if (isPadColumn == false) {
    return false
  }

  return pad.blockIndex < pad.shortBlockCount
}

function appendErrorCorrection(
  message: readonly number[],
  version: number,
): number[] {
  const eccPerBlock = readVersionTable(mediumEccPerBlock, version)
  const blockCount = readVersionTable(mediumBlockCount, version)
  const byteWidth = 8
  const rawCodewords = Math.floor(readRawModuleCount(version) / byteWidth)
  const shortBlockCount = blockCount - (rawCodewords % blockCount)
  const shortBlockLength = Math.floor(rawCodewords / blockCount)
  const shortMessageLength = shortBlockLength - eccPerBlock
  const divisor = readErrorDivisor(eccPerBlock)
  const blocks: number[][] = []
  let cursor = 0

  for (let blockIndex = 0; blockIndex < blockCount; blockIndex += 1) {
    const isShort = blockIndex < shortBlockCount
    const extraOctet = 1
    const messageLength = isShort
      ? shortMessageLength
      : shortMessageLength + extraOctet
    const blockMessage = message.slice(cursor, cursor + messageLength)

    cursor += blockMessage.length

    const correction = readErrorRemainder(blockMessage, divisor)

    if (isShort) {
      blockMessage.push(0)
    }

    blocks.push(blockMessage.concat(correction))
  }

  const interleaved: number[] = []
  const firstBlock = blocks[0]
  const isFirstMissing = firstBlock == null

  if (isFirstMissing) {
    throw new Error('qr block list is empty')
  }

  for (let index = 0; index < firstBlock.length; index += 1) {
    for (let blockIndex = 0; blockIndex < blocks.length; blockIndex += 1) {
      const isSkipped = readIsSkippedPad({
        blockIndex,
        index,
        shortBlockCount,
        shortMessageLength,
      })

      if (isSkipped) {
        continue
      }

      const block = blocks[blockIndex]
      const isBlockMissing = block == null

      if (isBlockMissing) {
        throw new Error('qr block is missing')
      }

      interleaved.push(readOctet(block, index))
    }
  }

  return interleaved
}

function appendBits(bits: number[], bitCount: number, packed: number) {
  let remaining = bitCount

  while (remaining > 0) {
    remaining -= 1

    const bit = (packed >>> remaining) & 1

    bits.push(bit)
  }
}

function packOctets(bits: readonly number[]): number[] {
  const octets: number[] = []
  const byteWidth = 8
  let index = 0

  while (index < bits.length) {
    let octet = 0
    let shift = byteWidth - 1

    while (shift >= 0) {
      const bit = readOctet(bits, index)

      octet = (octet << 1) | bit
      index += 1
      shift -= 1
    }

    octets.push(octet)
  }

  return octets
}

function encodeMessage(octets: readonly number[], version: number): number[] {
  const capacity = readMessageCodewordCount(version)
  const bits: number[] = []
  const modeBitCount = 4
  const byteMode = 0x4
  const octetBitCount = 8

  appendBits(bits, modeBitCount, byteMode)
  appendBits(bits, readCountBitLength(version), octets.length)

  for (const octet of octets) {
    appendBits(bits, octetBitCount, octet)
  }

  const capacityBits = capacity * octetBitCount
  const room = capacityBits - bits.length
  const fullTerminator = 4
  const isRoomSmall = room < fullTerminator
  const terminator = isRoomSmall ? room : fullTerminator
  const isTerminatorNeeded = terminator > 0

  if (isTerminatorNeeded) {
    appendBits(bits, terminator, 0)
  }

  const remainder = bits.length % octetBitCount
  const isUnaligned = remainder != 0

  if (isUnaligned) {
    appendBits(bits, octetBitCount - remainder, 0)
  }

  const packed = packOctets(bits)
  let padToggle = 0

  while (packed.length < capacity) {
    const isFirstPad = padToggle == 0

    if (isFirstPad) {
      packed.push(0xec)
    } else {
      packed.push(0x11)
    }

    padToggle = 1 - padToggle
  }

  return packed
}

function readIsOutside(side: number, x: number, y: number): boolean {
  const isXLow = x < 0

  if (isXLow) {
    return true
  }

  const isYLow = y < 0

  if (isYLow) {
    return true
  }

  const isXHigh = x >= side

  if (isXHigh) {
    return true
  }

  return y >= side
}

function readIsFinderDark(distance: number): boolean {
  const isInnerWhite = distance == 2

  if (isInnerWhite) {
    return false
  }

  const isSeparator = distance == 4

  if (isSeparator) {
    return false
  }

  return true
}

function drawFinder(grid: QrGrid, centerX: number, centerY: number) {
  const reach = 4
  const side = grid.modules.length

  for (let offsetY = -reach; offsetY <= reach; offsetY += 1) {
    for (let offsetX = -reach; offsetX <= reach; offsetX += 1) {
      const distance = Math.max(Math.abs(offsetX), Math.abs(offsetY))
      const x = centerX + offsetX
      const y = centerY + offsetY
      const isOutside = readIsOutside(side, x, y)

      if (isOutside) {
        continue
      }

      writeFunctionModule(grid, {
        isDark: readIsFinderDark(distance),
        x,
        y,
      })
    }
  }
}

function readIsAlignmentDark(distance: number): boolean {
  const isWhiteRing = distance == 1

  if (isWhiteRing) {
    return false
  }

  return true
}

function drawAlignment(grid: QrGrid, centerX: number, centerY: number) {
  const reach = 2

  for (let offsetY = -reach; offsetY <= reach; offsetY += 1) {
    for (let offsetX = -reach; offsetX <= reach; offsetX += 1) {
      const distance = Math.max(Math.abs(offsetX), Math.abs(offsetY))

      writeFunctionModule(grid, {
        isDark: readIsAlignmentDark(distance),
        x: centerX + offsetX,
        y: centerY + offsetY,
      })
    }
  }
}

interface AlignmentSpot {
  lastIndex: number
  xIndex: number
  yIndex: number
}

function readIsTopLeft(spot: AlignmentSpot): boolean {
  const isLeft = spot.xIndex == 0

  if (isLeft == false) {
    return false
  }

  return spot.yIndex == 0
}

function readIsBottomLeft(spot: AlignmentSpot): boolean {
  const isLeft = spot.xIndex == 0

  if (isLeft == false) {
    return false
  }

  return spot.yIndex == spot.lastIndex
}

function readIsTopRight(spot: AlignmentSpot): boolean {
  const isTop = spot.yIndex == 0

  if (isTop == false) {
    return false
  }

  return spot.xIndex == spot.lastIndex
}

function readIsFinderAlignment(spot: AlignmentSpot): boolean {
  const isTopLeft = readIsTopLeft(spot)

  if (isTopLeft) {
    return true
  }

  const isBottomLeft = readIsBottomLeft(spot)

  if (isBottomLeft) {
    return true
  }

  return readIsTopRight(spot)
}

function readAlignmentCenters(version: number, side: number): number[] {
  const isVersionOne = version == 1

  if (isVersionOne) {
    return []
  }

  const alignmentCount = Math.floor(version / 7) + 2
  const stepDividend = version * 8 + alignmentCount * 3 + 5
  const stepDivisor = alignmentCount * 4 - 4
  const step = Math.floor(stepDividend / stepDivisor) * 2
  const centers = [6]
  const edgeInset = 7
  let position = side - edgeInset

  while (centers.length < alignmentCount) {
    centers.splice(1, 0, position)
    position -= step
  }

  return centers
}

function drawAlignmentPatterns(grid: QrGrid, centers: readonly number[]) {
  const lastIndex = centers.length - 1

  for (let xIndex = 0; xIndex < centers.length; xIndex += 1) {
    for (let yIndex = 0; yIndex < centers.length; yIndex += 1) {
      const isFinderCorner = readIsFinderAlignment({
        lastIndex,
        xIndex,
        yIndex,
      })

      if (isFinderCorner) {
        continue
      }

      drawAlignment(
        grid,
        readOctet(centers, xIndex),
        readOctet(centers, yIndex),
      )
    }
  }
}

function drawTiming(grid: QrGrid) {
  const side = grid.modules.length
  const timingIndex = 6

  for (let index = 0; index < side; index += 1) {
    const isDark = index % 2 == 0

    writeFunctionModule(grid, { isDark, x: timingIndex, y: index })
    writeFunctionModule(grid, { isDark, x: index, y: timingIndex })
  }
}

function readBit(packed: number, index: number): boolean {
  const bit = (packed >>> index) & 1

  return bit == 1
}

function readMaskBits(mask: QrMask): number {
  const bits = qrMasks[mask]
  const isMissing = bits == null

  if (isMissing) {
    throw new Error('qr mask is missing')
  }

  return bits
}

function drawFormatBits(grid: QrGrid, mask: QrMask) {
  const maskBits = readMaskBits(mask)
  let remainder = maskBits
  const formatRounds = 10
  const formatPolynomial = 0x537

  for (let round = 0; round < formatRounds; round += 1) {
    const high = remainder >>> 9

    remainder = (remainder << 1) ^ (high * formatPolynomial)
  }

  const formatMask = 0x5412
  const packed = ((mask << 10) | remainder) ^ formatMask
  const side = grid.modules.length
  const formatBitCount = 15

  for (let bit = 0; bit <= 5; bit += 1) {
    writeFunctionModule(grid, { isDark: readBit(packed, bit), x: 8, y: bit })
  }

  writeFunctionModule(grid, { isDark: readBit(packed, 6), x: 8, y: 7 })
  writeFunctionModule(grid, { isDark: readBit(packed, 7), x: 8, y: 8 })
  writeFunctionModule(grid, { isDark: readBit(packed, 8), x: 7, y: 8 })

  for (let bit = 9; bit < formatBitCount; bit += 1) {
    writeFunctionModule(grid, {
      isDark: readBit(packed, bit),
      x: 14 - bit,
      y: 8,
    })
  }

  const lowCopy = 8

  for (let bit = 0; bit < lowCopy; bit += 1) {
    writeFunctionModule(grid, {
      isDark: readBit(packed, bit),
      x: side - 1 - bit,
      y: 8,
    })
  }

  for (let bit = lowCopy; bit < formatBitCount; bit += 1) {
    writeFunctionModule(grid, {
      isDark: readBit(packed, bit),
      x: 8,
      y: side - 15 + bit,
    })
  }

  writeFunctionModule(grid, { isDark: true, x: 8, y: side - 8 })
}

function drawVersionBits(grid: QrGrid, version: number) {
  const hasVersionInfo = version >= 7

  if (hasVersionInfo == false) {
    return
  }

  let remainder = version
  const versionRounds = 12
  const versionPolynomial = 0x1f25

  for (let round = 0; round < versionRounds; round += 1) {
    const high = remainder >>> 11

    remainder = (remainder << 1) ^ (high * versionPolynomial)
  }

  const packed = (version << 12) | remainder
  const versionBitCount = 18
  const side = grid.modules.length

  for (let bit = 0; bit < versionBitCount; bit += 1) {
    const isDark = readBit(packed, bit)
    const across = side - 11 + (bit % 3)
    const down = Math.floor(bit / 3)

    writeFunctionModule(grid, { isDark, x: across, y: down })
    writeFunctionModule(grid, { isDark, x: down, y: across })
  }
}

function drawFunctionPatterns(grid: QrGrid, version: number) {
  const side = grid.modules.length
  const finderCenter = 3
  const oppositeCenter = side - 4

  drawTiming(grid)
  drawFinder(grid, finderCenter, finderCenter)
  drawFinder(grid, oppositeCenter, finderCenter)
  drawFinder(grid, finderCenter, oppositeCenter)
  drawAlignmentPatterns(grid, readAlignmentCenters(version, side))
  drawFormatBits(grid, 0)
  drawVersionBits(grid, version)
}

function drawCodewords(grid: QrGrid, codewords: readonly number[]) {
  const side = grid.modules.length
  const octetBitCount = 8
  let bitIndex = 0
  const bitCount = codewords.length * octetBitCount

  for (let right = side - 1; right >= 1; right -= 2) {
    const isTimingColumn = right == 6

    if (isTimingColumn) {
      right = 5
    }

    for (let vert = 0; vert < side; vert += 1) {
      const pairSpan = 2

      for (let offset = 0; offset < pairSpan; offset += 1) {
        const x = right - offset
        const isUpward = ((right + 1) & 2) == 0
        const y = isUpward ? side - 1 - vert : vert
        const isFunction = readCell(grid.marks, x, y)

        if (isFunction) {
          continue
        }

        const isPastEnd = bitIndex >= bitCount

        if (isPastEnd) {
          continue
        }

        const octet = readOctet(codewords, bitIndex >>> 3)
        const bitInOctet = 7 - (bitIndex & 7)

        writeCell(grid.modules, { isDark: readBit(octet, bitInOctet), x, y })
        bitIndex += 1
      }
    }
  }
}

function readMaskInvert(mask: QrMask, x: number, y: number): boolean {
  switch (mask) {
    case 0:
      return (x + y) % 2 == 0

    case 1:
      return y % 2 == 0

    case 2:
      return x % 3 == 0

    case 3:
      return (x + y) % 3 == 0

    case 4:
      return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 == 0

    case 5: {
      const product = x * y
      const evenPart = product % 2
      const triplePart = product % 3

      return evenPart + triplePart == 0
    }

    case 6: {
      const product = x * y

      return ((product % 2) + (product % 3)) % 2 == 0
    }

    case 7: {
      const product = x * y

      return (((x + y) % 2) + (product % 3)) % 2 == 0
    }
  }
}

function applyMask(grid: QrGrid, mask: QrMask) {
  const side = grid.modules.length

  for (let y = 0; y < side; y += 1) {
    for (let x = 0; x < side; x += 1) {
      const isFunction = readCell(grid.marks, x, y)

      if (isFunction) {
        continue
      }

      const shouldInvert = readMaskInvert(mask, x, y)

      if (shouldInvert == false) {
        continue
      }

      const isDark = readCell(grid.modules, x, y)

      writeCell(grid.modules, { isDark: isDark == false, x, y })
    }
  }
}

function pushRun(history: number[], runLength: number, side: number) {
  const first = readOctet(history, 0)
  const isFirstEmpty = first == 0
  let stored = runLength

  if (isFirstEmpty) {
    stored += side
  }

  history.pop()
  history.unshift(stored)
}

function readFinderPatternScore(history: readonly number[]): number {
  const core = readOctet(history, 1)
  const isCoreEmpty = core <= 0

  if (isCoreEmpty) {
    return 0
  }

  const isSecond = readOctet(history, 2) == core

  if (isSecond == false) {
    return 0
  }

  const isThird = readOctet(history, 3) == core * 3

  if (isThird == false) {
    return 0
  }

  const isFourth = readOctet(history, 4) == core

  if (isFourth == false) {
    return 0
  }

  const isFifth = readOctet(history, 5) == core

  if (isFifth == false) {
    return 0
  }

  const wide = core * 4
  const first = readOctet(history, 0)
  const sixth = readOctet(history, 6)
  let score = 0
  const isLeftWide = first >= wide

  if (isLeftWide) {
    const isRightCore = sixth >= core

    if (isRightCore) {
      score += 1
    }
  }

  const isRightWide = sixth >= wide

  if (isRightWide) {
    const isLeftCore = first >= core

    if (isLeftCore) {
      score += 1
    }
  }

  return score
}

interface FinishedRuns {
  history: number[]
  isDark: boolean
  runLength: number
  side: number
}

function finishRuns(finished: FinishedRuns): number {
  let ended = finished.runLength

  if (finished.isDark) {
    pushRun(finished.history, ended, finished.side)
    ended = 0
  }

  ended += finished.side
  pushRun(finished.history, ended, finished.side)

  return readFinderPatternScore(finished.history)
}

function readLinePenalty(cells: readonly boolean[], side: number): number {
  const adjacentRunPenalty = 3
  const finderLikePenalty = 40
  let score = 0
  let runIsDark = false
  let runLength = 0
  const history = [0, 0, 0, 0, 0, 0, 0]

  for (const isDark of cells) {
    const isSame = isDark == runIsDark

    if (isSame) {
      runLength += 1

      const isFive = runLength == 5

      if (isFive) {
        score += adjacentRunPenalty
      }

      const isLonger = runLength > 5

      if (isLonger) {
        score += 1
      }

      continue
    }

    pushRun(history, runLength, side)

    const wasLight = runIsDark == false

    if (wasLight) {
      score += readFinderPatternScore(history) * finderLikePenalty
    }

    runIsDark = isDark
    runLength = 1
  }

  const closedScore = finishRuns({
    history,
    isDark: runIsDark,
    runLength,
    side,
  })

  score += closedScore * finderLikePenalty

  return score
}

function readColumn(modules: boolean[][], x: number): boolean[] {
  const cells: boolean[] = []

  for (let y = 0; y < modules.length; y += 1) {
    cells.push(readCell(modules, x, y))
  }

  return cells
}

function readIsSameBlock(modules: boolean[][], x: number, y: number): boolean {
  const color = readCell(modules, x, y)
  const isRightDifferent = readCell(modules, x + 1, y) != color

  if (isRightDifferent) {
    return false
  }

  const isBelowDifferent = readCell(modules, x, y + 1) != color

  if (isBelowDifferent) {
    return false
  }

  return readCell(modules, x + 1, y + 1) == color
}

function readBalancePenalty(modules: boolean[][]): number {
  const balanceUnit = 10
  let darkCount = 0

  for (const line of modules) {
    for (const isDark of line) {
      if (isDark) {
        darkCount += 1
      }
    }
  }

  const side = modules.length
  const total = side * side
  const difference = Math.abs(darkCount * 20 - total * balanceUnit)
  const bands = Math.ceil(difference / total) - 1
  const isNegative = bands < 0

  if (isNegative) {
    return 0
  }

  return bands * balanceUnit
}

function readPenalty(modules: boolean[][]): number {
  const blockPenalty = 3
  const side = modules.length
  let score = 0

  for (const line of modules) {
    score += readLinePenalty(line, side)
  }

  for (let x = 0; x < side; x += 1) {
    score += readLinePenalty(readColumn(modules, x), side)
  }

  const last = side - 1

  for (let y = 0; y < last; y += 1) {
    for (let x = 0; x < last; x += 1) {
      const isBlock = readIsSameBlock(modules, x, y)

      if (isBlock) {
        score += blockPenalty
      }
    }
  }

  score += readBalancePenalty(modules)

  return score
}

function readChosenModules(grid: QrGrid): boolean[][] {
  let bestModules = grid.modules
  let bestScore = Number.POSITIVE_INFINITY

  for (const mask of qrMasks) {
    const candidate = copyGrid(grid)

    applyMask(candidate, mask)
    drawFormatBits(candidate, mask)

    const score = readPenalty(candidate.modules)
    const isBetter = score < bestScore

    if (isBetter) {
      bestModules = candidate.modules
      bestScore = score
    }
  }

  return bestModules
}

export function readQrModules(text: string): QrModules {
  const octets = readUtf8Octets(text)
  const version = readVersion(octets.length)
  const modulesPerVersion = 4
  const finderPadding = 17
  const side = version * modulesPerVersion + finderPadding
  const grid = {
    marks: createGrid(side, false),
    modules: createGrid(side, false),
  }

  drawFunctionPatterns(grid, version)

  const message = encodeMessage(octets, version)
  const codewords = appendErrorCorrection(message, version)

  drawCodewords(grid, codewords)

  return {
    dark: freezeModules(readChosenModules(grid)),
    side,
  }
}

const mediumEccPerBlock = [
  -1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26,
  26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28,
  28, 28, 28,
]

const mediumBlockCount = [
  -1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17,
  18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49,
]
