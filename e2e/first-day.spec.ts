import {
  expect,
  goToFirstPlanning,
  openPlace,
  playUntilPlanning,
  task,
  test,
  workHeading,
} from './fixtures.ts'

test('plans the first day for all three brothers and plays it to day two', async ({ page }) => {
  await goToFirstPlanning(page)
  await expect(page.locator('.tagline')).toContainText('Day 1 of 7')

  // Every place starts folded, and the day cannot begin without three plans.
  const toggles = page.locator('.location-toggle')
  await expect(toggles.first()).toBeVisible()
  for (const toggle of await toggles.all()) {
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  }
  await expect(page.locator('.action-card')).toHaveCount(0)
  const begin = page.getByRole('button', { name: 'Begin the day' })
  await expect(begin).toBeDisabled()

  // Andreas goes to day labour; the list moves on to Henning by itself.
  await expect(workHeading(page)).toHaveText('Work for Andreas')
  await openPlace(page, 'Home')
  await task(page, 'Day labour for a neighbour').click()
  await expect(workHeading(page)).toHaveText('Work for Henning')
  await expect(page.locator('.brother-tab', { hasText: 'Andreas' })).toContainText(
    'Day labour for a neighbour',
  )

  // Henning can see where Andreas is going.
  const home = page.locator('.location-toggle', { hasText: 'Home' })
  await expect(home.locator('.plan-dot')).toHaveCount(1)
  await expect(home).toContainText('Andreas today.')
  await expect(task(page, 'Day labour for a neighbour')).toContainText('Andreas’s plan')

  await task(page, 'Rest at the hearth').click()
  await expect(workHeading(page)).toHaveText('Work for Casper')
  await task(page, 'Rest at the hearth').click()

  // With everyone planned, the list stays with the last brother.
  await expect(workHeading(page)).toHaveText('Work for Casper')
  await expect(page.locator('.plan-count')).toHaveText('3 of 3 plans chosen')
  await expect(home.locator('.plan-dot')).toHaveCount(3)

  await begin.click()
  await playUntilPlanning(page)
  await expect(page.locator('.tagline')).toContainText('Day 2 of 7')
  await expect(page.locator('.plan-count')).toHaveText('0 of 3 plans chosen')
  await expect(workHeading(page)).toHaveText('Work for Andreas')
})

test('opens the place of a brother’s plan when he is chosen again', async ({ page }) => {
  await goToFirstPlanning(page)
  await openPlace(page, 'Home')
  await task(page, 'Rest at the hearth').click()

  const home = page.locator('.location-toggle', { hasText: 'Home' })
  await home.click()
  await expect(home).toHaveAttribute('aria-expanded', 'false')

  await page.locator('.brother-tab', { hasText: 'Andreas' }).click()
  await expect(workHeading(page)).toHaveText('Work for Andreas')
  await expect(home).toHaveAttribute('aria-expanded', 'true')
  await expect(task(page, 'Rest at the hearth')).toHaveAttribute('aria-pressed', 'true')
})
