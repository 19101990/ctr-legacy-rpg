import { expect, goToFirstPlanning, task, test, workHeading } from './fixtures.ts'

test('shows the skip link only when it has keyboard focus', async ({ page }) => {
  await page.goto('/')
  const skip = page.getByRole('link', { name: 'Skip to the game' })
  await expect(skip).not.toBeInViewport()

  await page.keyboard.press('Tab')
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()

  await page.keyboard.press('Enter')
  await expect(page.locator('#main-content')).toBeFocused()
  await expect(skip).not.toBeInViewport()
})

test('plans a whole day with the keyboard', async ({ page }) => {
  await goToFirstPlanning(page)

  const home = page.locator('.location-toggle', { hasText: 'Home' })
  await home.focus()
  await page.keyboard.press('Enter')
  await expect(home).toHaveAttribute('aria-expanded', 'true')

  // The first task under Home is next in the tab order.
  await page.keyboard.press('Tab')
  const rest = task(page, 'Rest at the hearth')
  await expect(rest).toBeFocused()

  // Each Enter plans for the brother shown and moves on to the next one.
  await page.keyboard.press('Enter')
  await expect(workHeading(page)).toHaveText('Work for Henning')
  await expect(rest).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(workHeading(page)).toHaveText('Work for Casper')
  await page.keyboard.press('Enter')

  await expect(page.locator('.plan-count')).toHaveText('3 of 3 plans chosen')
  await expect(page.getByRole('button', { name: 'Begin the day' })).toBeEnabled()
})

test('moves between the tabs with the arrow keys', async ({ page }) => {
  await page.goto('/')
  const story = page.getByRole('tab', { name: 'Story' })
  await story.focus()

  await page.keyboard.press('ArrowRight')
  const hof = page.getByRole('tab', { name: 'The Hof' })
  await expect(hof).toBeFocused()
  await expect(hof).toHaveAttribute('aria-selected', 'true')

  await page.keyboard.press('End')
  await expect(page.getByRole('tab', { name: 'Rules' })).toBeFocused()
  await expect(page.getByRole('heading', { name: 'How to play' })).toBeVisible()
})
