import { describe, expect, it } from 'vitest'
import { actions } from '../engine/chapters'
import { nextTab, nextUnplannedBrother, plannedLocation } from './helpers'

describe('nextUnplannedBrother', () => {
  it('starts with the first brother without a plan', () => {
    expect(nextUnplannedBrother({})).toBe('andreas')
    expect(nextUnplannedBrother({ andreas: 'rest' })).toBe('henning')
  })

  it('moves on in brother order and wraps round', () => {
    expect(nextUnplannedBrother({ andreas: 'rest' }, 'andreas')).toBe('henning')
    expect(nextUnplannedBrother({ casper: 'rest' }, 'casper')).toBe('andreas')
    expect(nextUnplannedBrother({ andreas: 'rest', casper: 'rest' }, 'casper')).toBe('henning')
  })

  it('skips brothers who already have a plan, such as a forced rest', () => {
    expect(nextUnplannedBrother({ andreas: 'rest', henning: 'rest' }, 'andreas')).toBe('casper')
  })

  it('is null when every brother has a plan', () => {
    expect(
      nextUnplannedBrother({ andreas: 'rest', henning: 'rest', casper: 'rest' }, 'henning'),
    ).toBeNull()
  })
})

describe('plannedLocation', () => {
  it('finds the place of the brother’s plan', () => {
    const action = actions.find((candidate) => candidate.location)!
    expect(plannedLocation({ henning: action.id }, 'henning')).toBe(action.location)
  })

  it('is undefined without a plan', () => {
    expect(plannedLocation({}, 'henning')).toBeUndefined()
  })
})

const order = ['story', 'hof', 'rules'] as const

describe('nextTab', () => {
  it('moves right and left, wrapping at the ends', () => {
    expect(nextTab(order, 'story', 'ArrowRight')).toBe('hof')
    expect(nextTab(order, 'rules', 'ArrowRight')).toBe('story')
    expect(nextTab(order, 'story', 'ArrowLeft')).toBe('rules')
    expect(nextTab(order, 'hof', 'ArrowLeft')).toBe('story')
  })

  it('jumps to the first and last tab', () => {
    expect(nextTab(order, 'hof', 'Home')).toBe('story')
    expect(nextTab(order, 'hof', 'End')).toBe('rules')
  })

  it('ignores other keys and unknown tabs', () => {
    expect(nextTab(order, 'hof', 'Enter')).toBeNull()
    expect(nextTab(order, 'nope' as never, 'ArrowRight')).toBeNull()
  })
})
