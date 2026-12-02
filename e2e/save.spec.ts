import {
  expect,
  goToFirstPlanning,
  openPlace,
  PLANNING,
  sceneHeading,
  task,
  test,
  workHeading,
} from './fixtures.ts'

const SAVE_KEY = 'coming-home-save'

test('picks the game up again after a reload', async ({ page }) => {
  await goToFirstPlanning(page)
  await openPlace(page, 'Home')
  await task(page, 'Rest at the hearth').click()

  await page.reload()

  await expect(sceneHeading(page)).toHaveText(PLANNING)
  await expect(page.locator('.brother-tab', { hasText: 'Andreas' })).toContainText(
    'Rest at the hearth',
  )
  await expect(page.locator('.plan-count')).toHaveText('1 of 3 plans chosen')
  // Planning carries on with the first brother who still needs a plan.
  await expect(workHeading(page)).toHaveText('Work for Henning')
})

test('asks before starting a new game', async ({ page }) => {
  await goToFirstPlanning(page)
  const newGame = page.getByRole('button', { name: 'New game' })

  page.once('dialog', (dialog) => dialog.dismiss())
  await newGame.click()
  await expect(sceneHeading(page)).toHaveText(PLANNING)

  page.once('dialog', (dialog) => dialog.accept())
  await newGame.click()
  await expect(sceneHeading(page)).toHaveText('The huts in the hills')

  await page.reload()
  await expect(sceneHeading(page)).toHaveText('The huts in the hills')
})

test('starts a new game when the save cannot be used', async ({ page }) => {
  await goToFirstPlanning(page)
  await page.evaluate((key) => {
    localStorage.setItem(
      key,
      JSON.stringify({ state: { game: { v: 3, ch: 99, mode: 'plan' } }, version: 1 }),
    )
  }, SAVE_KEY)

  await page.reload()

  await expect(sceneHeading(page)).toHaveText('The huts in the hills')
})
