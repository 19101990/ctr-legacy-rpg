import { useState } from 'react'
import { resolveCost } from '../engine/content'
import type { ActionContent } from '../engine/content'
import { canPlanAction } from '../engine/flow'
import { actions as allActions, getChapter } from '../engine/chapters'
import { gmin } from '../engine/rules'
import { BROTHER_IDS } from '../engine/types'
import type { BrotherId, GameState } from '../engine/types'
import {
  BROTHER_NAMES,
  ATTRIBUTE_LABELS,
  BROTHER_COLORS,
  LOCATIONS,
  LOCATION_ORDER,
} from './constants'
import { canPay, actionName, plannedLocation } from './helpers'
import { StaminaDots } from './common'

/** Brothers whose plan for today is somewhere at the given location. */
function brothersPlannedAt(state: GameState, location: string): BrotherId[] {
  return BROTHER_IDS.filter(
    (brother) => plannedLocation(state.plans, brother) === location,
  )
}

function withLocation(
  open: ReadonlySet<string>,
  location: string | undefined,
): ReadonlySet<string> {
  if (location === undefined || open.has(location)) return open
  return new Set(open).add(location)
}

export function PlanningCard({
  state,
  selectedBrother,
  availableActions,
  assignedCount,
  onSelectBrother,
  onChooseAction,
  onBegin,
}: {
  state: GameState
  selectedBrother: BrotherId
  availableActions: ActionContent[]
  assignedCount: number
  onSelectBrother: (brother: BrotherId) => void
  onChooseAction: (actionId: string) => void
  onBegin: () => void
}) {
  // Places start folded, so the day reads as a short list of places. The place
  // where the chosen brother already has a plan opens, so his plan is in view.
  const [openLocations, setOpenLocations] = useState<ReadonlySet<string>>(
    () => withLocation(new Set(), plannedLocation(state.plans, selectedBrother)),
  )
  const [shownBrother, setShownBrother] = useState(selectedBrother)
  if (shownBrother !== selectedBrother) {
    setShownBrother(selectedBrother)
    setOpenLocations((current) =>
      withLocation(current, plannedLocation(state.plans, selectedBrother)),
    )
  }

  const groupedActions = LOCATION_ORDER.flatMap((location) => {
    const actions = availableActions.filter(
      (action) => action.location === location,
    )
    return actions.length > 0 ? [{ location, actions }] : []
  })

  function toggleLocation(location: string) {
    setOpenLocations((current) => {
      const next = new Set(current)
      if (next.has(location)) next.delete(location)
      else next.add(location)
      return next
    })
  }

  const selectedName = BROTHER_NAMES[selectedBrother]

  return (
    <section className="planning-card" aria-labelledby="planning-title">
      <div className="planning-heading">
        <div>
          <p className="section-label">Day {state.day} of {getChapter(state.ch).days}</p>
          <h2 id="planning-title">Set the household to work</h2>
        </div>
        <p className="plan-count" aria-live="polite">
          {assignedCount} of 3 plans chosen
        </p>
      </div>
      <p className="day-heading">{getChapter(state.ch).headings[state.day]}</p>
      <p className="planning-intro">
        Choose one task for each brother. Work happens in brother order; costs,
        stamina and results carry through the whole chapter.
      </p>

      <h3 className="sub">Today’s plans</h3>
      <div className="brother-tabs" role="group" aria-label="Choose a brother">
        {BROTHER_IDS.map((brother) => (
          <button
            aria-pressed={selectedBrother === brother}
            className={`brother-tab ${BROTHER_COLORS[brother]}${selectedBrother === brother ? ' selected' : ''}`}
            key={brother}
            onClick={() => onSelectBrother(brother)}
          >
            <span className="monogram" aria-hidden="true">
              {BROTHER_NAMES[brother][0]}
            </span>
            <span className="brother-tab-body">
              <span className="brother-tab-heading">
                <strong>{BROTHER_NAMES[brother]}</strong>
                <StaminaDots
                  current={state.chars[brother].stam}
                  max={state.chars[brother].stamMax}
                  label={`${BROTHER_NAMES[brother]} stamina`}
                />
              </span>
              <small>
                {state.plans[brother]
                  ? actionName(state.plans[brother]!)
                  : 'No plan chosen'}
                {state.forced[brother] ? ' · must rest' : ''}
              </small>
            </span>
          </button>
        ))}
      </div>

      <div className={`work-area ${BROTHER_COLORS[selectedBrother]}`}>
        {/* Announced when the planning moves on to the next brother by itself. */}
        <h3 className="work-heading" aria-live="polite">
          <span className="monogram small-mono" aria-hidden="true">
            {selectedName[0]}
          </span>
          <span>
            Work for <span className="work-name">{selectedName}</span>
          </span>
        </h3>
        {groupedActions.length > 0 ? (
          <div className="location-list">
            {groupedActions.map(({ location, actions }) => (
              <LocationGroup
                actions={actions}
                key={location}
                location={location}
                onChooseAction={onChooseAction}
                onToggle={() => toggleLocation(location)}
                open={openLocations.has(location)}
                selectedBrother={selectedBrother}
                state={state}
              />
            ))}
          </div>
        ) : (
          <p className="empty-note">
            No work is available for {selectedName} today. Choose another
            brother.
          </p>
        )}
      </div>

      <div className="plan-footer">
        <button
          className="btn primary"
          disabled={assignedCount !== BROTHER_IDS.length}
          onClick={onBegin}
        >
          Begin the day
        </button>
        <p className="small">
          {assignedCount} of 3 brothers have a plan
        </p>
      </div>
    </section>
  )
}

function LocationGroup({
  state,
  location,
  actions,
  selectedBrother,
  open,
  onToggle,
  onChooseAction,
}: {
  state: GameState
  location: string
  actions: ActionContent[]
  selectedBrother: BrotherId
  open: boolean
  onToggle: () => void
  onChooseAction: (actionId: string) => void
}) {
  const panelId = `location-panel-${location}`
  const here = brothersPlannedAt(state, location)
  const hereNames = here.map((brother) => BROTHER_NAMES[brother]).join(' and ')

  return (
    <section className={`location-group${open ? ' open' : ''}`}>
      <h4 className="location-heading">
        <button
          aria-controls={panelId}
          aria-expanded={open}
          className="location-toggle"
          onClick={onToggle}
          type="button"
        >
          <span className="location-chevron" aria-hidden="true">
            ›
          </span>
          <span className="location-text">
            <span className="location-name">
              {LOCATIONS[location]?.name ?? location}
            </span>
            <span className="location-description">
              {LOCATIONS[location]?.description}
            </span>
          </span>
          <span className="location-meta">
            {here.length > 0 ? (
              <span className="plan-dots" title={`${hereNames} today`}>
                {here.map((brother) => (
                  <span
                    aria-hidden="true"
                    className={`plan-dot ${BROTHER_COLORS[brother]}`}
                    key={brother}
                  />
                ))}
                <span className="visually-hidden">{`${hereNames} today.`}</span>
              </span>
            ) : null}
            <span className="location-count">
              {actions.length} {actions.length === 1 ? 'task' : 'tasks'}
            </span>
          </span>
        </button>
      </h4>
      {open ? (
        <div className="action-list" id={panelId}>
          {actions.map((action) => (
            <ActionCard
              action={action}
              key={action.id}
              onChoose={() => onChooseAction(action.id)}
              selectedBrother={selectedBrother}
              state={state}
            />
          ))}
        </div>
      ) : null}
    </section>
  )
}

function ActionCard({
  state,
  action,
  selectedBrother,
  onChoose,
}: {
  state: GameState
  action: ActionContent
  selectedBrother: BrotherId
  onChoose: () => void
}) {
  const selectedName = BROTHER_NAMES[selectedBrother]
  const chosen = state.plans[selectedBrother] === action.id
  const others = BROTHER_IDS.filter(
    (brother) => brother !== selectedBrother && state.plans[brother] === action.id,
  )
  const asSelected = { ...state, lead: selectedBrother }
  const canAfford =
    !action.cost || canPay(asSelected, resolveCost(action.cost, asSelected))
  const canPlan =
    !state.forced[selectedBrother] &&
    canAfford &&
    canPlanAction(state, selectedBrother, action, allActions)

  return (
    <button
      aria-pressed={chosen}
      className={`action-card${chosen ? ' selected' : ''}`}
      disabled={!canPlan}
      onClick={onChoose}
    >
      <span className="action-topline">
        <span className="action-name">{action.name}</span>
        {action.check || action.contest ? (
          <span className="ctag risk">
            Risky: {ATTRIBUTE_LABELS[(action.check ?? action.contest)!.attr]}
          </span>
        ) : action.gate ? (
          <span className="ctag gate">
            {ATTRIBUTE_LABELS[action.gate.attr]}
            {gmin(action.gate, state.ch) > 2 ? ` ${gmin(action.gate, state.ch)}+` : ''}
          </span>
        ) : null}
      </span>
      <span className="action-description">{action.description}</span>
      <span className="action-footline">
        <span className="action-others">
          {others.map((brother) => (
            <span className={`ctag who ${BROTHER_COLORS[brother]}`} key={brother}>
              {BROTHER_NAMES[brother]}’s plan
            </span>
          ))}
        </span>
        <span className="action-selection">
          {chosen
            ? `${selectedName}’s plan`
            : canAfford
              ? `Choose for ${selectedName}`
              : 'Not enough resources'}
        </span>
      </span>
    </button>
  )
}
