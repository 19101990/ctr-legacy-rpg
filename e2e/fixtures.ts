import { test as base, expect, type Page } from '@playwright/test'

/**
 * Every test page rolls the same dice: Math.random is replaced by a seeded
 * generator before the game loads, so a run plays out the same way each time.
 */
export const test = base.extend({
  // The callback is named `provide`, not Playwright's usual `use`, so the
  // React hooks lint rule does not take it for a hook.
  page: async ({ page }, provide) => {
    await page.addInitScript(() => {
      let seed = 7
      Math.random = () => {
        seed = (seed * 16807) % 2147483647
        return (seed - 1) / 2147483646
      }
    })
    await provide(page)
  },
})

export { expect }

export const PLANNING = 'Set the household to work'

/** The heading of whatever the story area is showing. */
export const sceneHeading = (page: Page) =>
  page.locator('#main-content h2').first()

/** Clicks through the opening scenes up to the first day's planning. */
export async function goToFirstPlanning(page: Page) {
  await page.goto('/')
  await expect(sceneHeading(page)).toHaveText('The huts in the hills')
  await page.getByRole('button', { name: 'Lead the family down at first light.' }).click()
  await page.getByRole('button', { name: 'Begin the first day.' }).click()
  await expect(sceneHeading(page)).toHaveText(PLANNING)
}

/**
 * Plays through results, evening scenes and morning events, taking the first
 * choice each time, until the next planning screen.
 */
export async function playUntilPlanning(page: Page) {
  for (let step = 0; step < 30; step++) {
    if ((await sceneHeading(page).textContent()) === PLANNING) return
    const choice = page.locator('button.choice:enabled').first()
    if (await choice.isVisible()) {
      await choice.click()
      continue
    }
    await page.getByRole('button', { name: /^(Continue|Accept result|Roll)/ }).first().click()
  }
  throw new Error('Did not reach the next planning screen')
}

/** Opens a place in the work list, if it is folded. */
export async function openPlace(page: Page, name: string) {
  const toggle = page.locator('.location-toggle', { hasText: name })
  if ((await toggle.getAttribute('aria-expanded')) === 'false') await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
}

/** The button that picks a task, found by the task's name. */
export const task = (page: Page, name: string) =>
  page.locator('.action-card', { has: page.locator('.action-name', { hasText: name }) })

/** The words of the heading that names the brother the work list is for (without his initial). */
export const workHeading = (page: Page) =>
  page.locator('.work-heading > span:not(.monogram)')
