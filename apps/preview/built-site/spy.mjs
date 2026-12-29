export async function spyOn(page, name) {
  const start = Date.now()
  const say = (text) => process._rawDebug(`NOTE ${name} ${Date.now() - start} ${text}`)

  await page.addInitScript(() => {
    window.addEventListener('error', (event) => {
      console.info('SPY', event.error?.message?.slice(0, 160), 'CAUSE', event.error?.cause?.message?.slice(0, 700), 'STACK', event.error?.cause?.stack?.split('\n').slice(0, 14).join(' | '))
    })
  })
  page.on('console', (message) => say(`console ${message.text().slice(0, 3000)}`))
  page.on('pageerror', (error) => say(`error ${error.message.slice(0, 200)}`))

  return say
}
