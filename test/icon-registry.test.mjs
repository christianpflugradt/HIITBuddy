import test from 'node:test'
import assert from 'node:assert/strict'

import { createDefaultConfig } from '../dist/config/default-config.js'
import {
  AUTO_ICON_ID,
  findIconAssets,
  getUniqueRandomConcreteIconIds,
  hasIcon,
  renderExerciseIcon,
} from '../dist/icons/icon-registry.js'

const allIcons = findIconAssets('')
const EXERCISE_ICON_IDS = allIcons.map((icon) => icon.id)
const CONCRETE_EXERCISE_ICON_IDS = EXERCISE_ICON_IDS.filter(
  (iconId) => iconId !== AUTO_ICON_ID,
)

test('icon registry contains HYROX defaults plus custom exercise examples', () => {
  const expectedIds = [
    'auto',
    'skierg',
    'sled_push',
    'sled_pull',
    'burpee_broad_jumps',
    'rowing',
    'farmers_carry',
    'sandbag_lunges',
    'wall_balls',
    'kettlebell_row',
    'lunges',
    'push_ups',
    'air_squats',
    'plank',
    'box_jumps',
    'jump_rope',
    'pull_ups',
    'battle_ropes',
    'kettlebell_swings',
    'dumbbell_press',
    'deadlift',
    'sit_ups',
    'mountain_climbers',
    'medicine_ball_slams',
    'step_ups',
    'bike',
    'thrusters',
    'burpees',
    'jumping_jacks',
    'high_knees',
    'lateral_shuffle',
    'wall_sit',
    'calf_raises',
    'glute_bridge',
    'hip_thrust',
    'russian_twists',
    'v_ups',
    'hollow_hold',
    'back_extensions',
    'bench_dips',
    'handstand_push_ups',
    'ring_rows',
    'rope_climb',
    'tire_flips',
    'goblet_squats',
    'front_squats',
    'overhead_squats',
    'clean_and_press',
    'snatch',
    'lateral_raises',
  ]

  assert.deepEqual(EXERCISE_ICON_IDS, expectedIds)
  assert.equal(EXERCISE_ICON_IDS.length, 50)
  assert.equal(AUTO_ICON_ID, 'auto')
  assert.equal(CONCRETE_EXERCISE_ICON_IDS.includes(AUTO_ICON_ID), false)
  assert.equal(CONCRETE_EXERCISE_ICON_IDS.length, expectedIds.length - 1)
  assert.equal(hasIcon('kettlebell_row'), true)
  assert.equal(hasIcon('lunges'), true)
  assert.equal(hasIcon('auto'), true)
})

test('every default exercise references an available icon', () => {
  for (const exercise of createDefaultConfig().exercises) {
    assert.equal(
      hasIcon(exercise.iconId),
      true,
      `${exercise.name} icon is missing`,
    )
  }
})

test('unique random concrete icon selection excludes reserved icons and duplicates', () => {
  const reservedIconIds = CONCRETE_EXERCISE_ICON_IDS.slice(0, 3)
  const selectedIconIds = getUniqueRandomConcreteIconIds(5, reservedIconIds)

  assert.equal(selectedIconIds.length, 5)
  assert.equal(new Set(selectedIconIds).size, selectedIconIds.length)

  for (const iconId of selectedIconIds) {
    assert.equal(reservedIconIds.includes(iconId), false)
    assert.equal(CONCRETE_EXERCISE_ICON_IDS.includes(iconId), true)
  }

  assert.throws(
    () => getUniqueRandomConcreteIconIds(CONCRETE_EXERCISE_ICON_IDS.length + 1),
    /Not enough unique exercise icons/u,
  )
})

test('rendered icons are inline SVGs without text or external image references', () => {
  for (const icon of allIcons) {
    assert.match(icon.svg, /^<svg /u)
    assert.match(icon.svg, /viewBox="0 0 64 64"/u)
    assert.match(icon.svg, /stroke-linecap="round"/u)
    assert.doesNotMatch(icon.svg, /<text\b/iu)
    assert.doesNotMatch(icon.svg, /<title\b/iu)
    assert.doesNotMatch(icon.svg, /href=/iu)
    assert.equal(icon.svg.includes(icon.label), false)
  }
})

test('render helper supports decorative and labelled output', () => {
  const decorativeSvg = renderExerciseIcon('sled_push', {
    className: 'exercise-icon',
  })
  const labelledSvg = renderExerciseIcon('sled_push', {
    decorative: false,
  })

  assert.match(decorativeSvg, /class="exercise-icon"/u)
  assert.match(decorativeSvg, /aria-hidden="true"/u)
  assert.match(labelledSvg, /role="img"/u)
  assert.match(labelledSvg, /aria-label="Sled Push"/u)
  assert.throws(() => renderExerciseIcon('unknown'), /Unknown exercise icon/u)
})

test('icon search matches labels, ids, and tags', () => {
  assert.deepEqual(
    findIconAssets('sled').map((icon) => icon.id),
    ['sled_push', 'sled_pull'],
  )
  assert.deepEqual(
    findIconAssets('kettlebell').map((icon) => icon.id),
    ['kettlebell_row', 'kettlebell_swings', 'goblet_squats'],
  )
  assert.deepEqual(
    findIconAssets('auto').map((icon) => icon.id),
    ['auto'],
  )
  assert.equal(findIconAssets('rowing')[0]?.label, 'Rowing')
})
