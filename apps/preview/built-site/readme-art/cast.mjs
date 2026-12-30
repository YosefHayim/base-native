// The cards of the pictures. Each is made of components from ui.mjs.
import {
  box,
  COLORS,
  drawAvatarGroup,
  drawBadge,
  drawButton,
  drawCard,
  drawCheckbox,
  drawChevron,
  drawFieldFrame,
  drawHeading,
  drawRadio,
  drawSlider,
  drawSwitch,
} from './ui.mjs'

export const INVITE = {
  width: 400,
  height: 408,
  name: 'Priya Raman',
  field: { x: 24, y: 108, width: 352 },
  select: { x: 24, y: 186, width: 352 },
  checkboxes: { x: 24, first: 250, second: 282 },
  button: { x: 24, y: 340, width: 352 },
}

export function drawInvite(text, { brand }) {
  const { field, select, checkboxes, button } = INVITE
  const labels =
    text.write('Name', {
      x: 24,
      y: 98,
      size: 13,
      weight: 'bold',
    }) + text.write('Role', { x: 24, y: 176, size: 13, weight: 'bold' })
  const checks = [
    { label: 'Send a welcome email', y: checkboxes.first, isChecked: true },
    { label: 'Give access to billing', y: checkboxes.second, isChecked: false },
  ].map(function drawChoice({ label, y, isChecked }) {
    const tick = drawCheckbox({ x: checkboxes.x, y, brand, isChecked })
    const words = text.write(label, { x: 56, y: y + 15, size: 14 })

    return tick + words
  })

  return (
    drawCard(INVITE) +
    drawHeading(text, {
      title: 'Invite a teammate',
      line: 'They will get a link to join Northwind',
    }) +
    labels +
    drawFieldFrame(field) +
    drawFieldFrame(select) +
    drawChevron({ x: 354, y: 208 }) +
    checks.join('') +
    drawButton(text, { ...button, label: 'Send invite', brand })
  )
}

export const PREFERENCES = { width: 320, height: 332 }

export function drawPreferences(text, { brand }) {
  const switches = [
    { label: 'Email updates', y: 80, isOn: true },
    { label: 'Weekly report', y: 118, isOn: false },
  ].map(function drawRow({ label, y, isOn }) {
    const words = text.write(label, { x: 24, y: y + 18, size: 14 })

    return words + drawSwitch({ x: 252, y, brand, isOn })
  })
  const plans = [
    { label: 'Monthly', x: 24, isChosen: false },
    { label: 'Yearly', x: 150, isChosen: true },
  ].map(function drawPlan({ label, x, isChosen }) {
    const dot = drawRadio({ x, y: 196, brand, isChosen })

    return dot + text.write(label, { x: x + 30, y: 211, size: 14 })
  })

  return (
    drawCard(PREFERENCES) +
    drawHeading(text, { title: 'Preferences', line: 'For your whole team' }) +
    switches.join('') +
    `<path d="M24 170H296" stroke="${COLORS.edge}"/>` +
    plans.join('') +
    text.write('Seats', { x: 24, y: 260, size: 14 }) +
    text.write('24', {
      x: 296,
      y: 260,
      size: 14,
      weight: 'bold',
      align: 'end',
    }) +
    drawSlider({ x: 24, y: 292, width: 272, brand, share: 0.6 })
  )
}

export const INVOICES = { width: 460, height: 300 }

export function drawInvoices(text, { brand }) {
  const heads = [
    { label: 'Invoice', x: 24 },
    { label: 'Client', x: 112 },
    { label: 'Status', x: 278 },
  ].map(function writeHead({ label, x }) {
    return text.write(label, { x, y: 130, size: 12, tone: 'faint' })
  })
  const rows = [
    {
      number: '1042',
      client: 'Harbor Studio',
      status: 'Open',
      kind: 'primary',
    },
    { number: '1041', client: 'Northwind', status: 'Paid', kind: 'secondary' },
    { number: '1040', client: 'Alfama Ltd', status: 'Draft', kind: 'outline' },
    { number: '1039', client: 'Corner Co', status: 'Paid', kind: 'secondary' },
  ].map(function drawRow({ number, client, status, kind }, position) {
    const y = 144 + position * 38

    return (
      `<path d="M24 ${y}H436" stroke="${COLORS.edge}"/>` +
      text.write(number, { x: 24, y: y + 24, size: 14 }) +
      text.write(client, { x: 112, y: y + 24, size: 14 }) +
      drawBadge(text, {
        right: 278 + 58,
        y: y + 7,
        label: status,
        kind,
        brand,
      })
    )
  })

  return (
    drawCard(INVOICES) +
    drawHeading(text, { title: 'Team', line: '12 members, 4 open invoices' }) +
    drawAvatarGroup(text, { x: 24, y: 88 }) +
    box({
      x: 236,
      y: 72,
      width: 108,
      height: 34,
      attributes: `fill="${COLORS.muted}"`,
    }) +
    text.write('Manage', {
      x: 290,
      y: 94,
      size: 13,
      weight: 'bold',
      align: 'middle',
    }) +
    heads.join('') +
    rows.join('')
  )
}
