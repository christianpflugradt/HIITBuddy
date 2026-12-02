import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createInterface } from 'node:readline'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright'

import { createDefaultConfig } from '../dist/config/default-config.js'
import { createShareUrl, readConfigFromUrl } from '../dist/domain/share-link.js'

const port = 4174
const origin = `http://127.0.0.1:${port}`
let server
let browser

before(async () => {
  server = spawn(process.execPath, ['scripts/serve.mjs'], {
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'inherit'],
  })

  const lines = createInterface({ input: server.stdout })
  try {
    const [ready] = await once(lines, 'line', {
      signal: AbortSignal.timeout(10_000),
    })
    if (!ready.startsWith('HIITBuddy static server listening')) {
      throw new Error(`Unexpected static server output: ${ready}`)
    }
  } finally {
    lines.close()
  }

  browser = await chromium.launch()
})

after(async () => {
  try {
    await browser?.close()
  } finally {
    server?.kill()
  }
})

const openPage = async (t, options) => {
  const context = await browser.newContext(options)
  t.after(() => context.close())
  return context.newPage()
}

const startWorkout = async (page) => {
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await page.getByText('Get Ready', { exact: true }).waitFor()
}

const trainingConfig = () => {
  const config = createDefaultConfig()
  config.people = [{ id: 'p1', name: 'Mina', active: true }]
  config.selectedExerciseIds = ['rowing', 'wall_balls']
  config.timer.getReadySeconds = 5
  config.timer.workSeconds = 5
  return config
}

// @verifies REQ-0001, REQ-0002, REQ-0008
test('setup navigation preserves edits and shares them only on Copy', async (t) => {
  const page = await openPage(t, {
    serviceWorkers: 'block',
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  await page.goto(origin)
  await page.getByRole('button', { name: 'New Workout' }).click()
  const requests = []
  page.on('request', (request) => requests.push(request.url()))

  await page.getByRole('button', { name: 'Add', exact: true }).click()
  await page.getByRole('textbox', { name: 'Name' }).fill('Jörg')
  await page.getByRole('button', { name: 'OK', exact: true }).click()
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await page.getByRole('heading', { name: 'Exercises', level: 1 }).waitFor()
  assert.equal(
    await page.getByRole('button', { name: 'Copy', exact: true }).isVisible(),
    true,
  )
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await page.getByText('Jörg', { exact: true }).waitFor()
  await page.getByRole('button', { name: 'Copy', exact: true }).click()
  await page.getByText('Settings copied', { exact: true }).waitFor()

  const copiedUrl = await page.evaluate(() => navigator.clipboard.readText())
  assert.equal(readConfigFromUrl(copiedUrl).people[0].name, 'Jörg')
  assert.equal(new URL(page.url()).searchParams.has('config'), false)
  assert.deepEqual(requests, [])
  assert.deepEqual(
    await page.evaluate(async () => ({
      cookies: document.cookie,
      local: localStorage.length,
      session: sessionStorage.length,
      databases: await indexedDB.databases(),
    })),
    { cookies: '', local: 0, session: 0, databases: [] },
  )

  await page.reload()
  await page.getByRole('button', { name: 'New Workout' }).click()
  await page.getByText('No active people', { exact: true }).waitFor()
})

// @verifies REQ-0009, REQ-0024
test('links open for review, preserve opaque setup values and recover from invalid versions', async (t) => {
  const page = await openPage(t, { serviceWorkers: 'block' })
  const config = trainingConfig()
  const personId = 'team "A" & B'
  const personName = 'Mina <team A>'
  const exerciseId = 'station "A" & B'
  const exerciseName = 'Carry <team A>'
  config.people = [{ id: personId, name: personName, active: true }]
  config.exercises.push({
    id: exerciseId,
    name: exerciseName,
    iconId: 'rowing',
    builtIn: false,
    selected: true,
  })
  config.selectedExerciseIds = [exerciseId]

  await page.goto(createShareUrl(config, origin))
  await page.getByRole('heading', { name: 'People', level: 1 }).waitFor()
  await page.getByText(personName, { exact: true }).waitFor()
  const pool = page.getByRole('button', { name: 'Pool', exact: true })
  assert.equal(await pool.getAttribute('data-person-id'), personId)
  await pool.click()
  await page.getByText('0 active / 1 pool', { exact: true }).waitFor()

  await page.getByRole('button', { name: 'Next', exact: true }).click()
  const exercise = page.getByRole('checkbox', { name: exerciseName })
  assert.equal(await exercise.getAttribute('data-exercise-id'), exerciseId)
  assert.equal(await exercise.isChecked(), true)
  await page.getByText(exerciseName, { exact: true }).click()
  await page.getByText('0 selected', { exact: true }).waitFor()
  assert.equal(await exercise.isChecked(), false)

  const invalid = new URL(origin)
  invalid.searchParams.set(
    'config',
    Buffer.from(JSON.stringify({ ...config, schemaVersion: 2 })).toString(
      'base64url',
    ),
  )
  await page.goto(invalid.href)
  await page.getByRole('heading', { name: 'People', level: 1 }).waitFor()
  await page.getByText('No active people', { exact: true }).waitFor()
})

// @verifies REQ-0027
test('links with an unknown icon keep the setup and replace that icon with Auto', async (t) => {
  const page = await openPage(t, {
    serviceWorkers: 'block',
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  const config = trainingConfig()
  config.exercises.push({
    id: 'carry',
    name: 'Carry',
    iconId: 'retired_icon',
    builtIn: false,
    selected: true,
  })
  config.selectedExerciseIds.push('carry')
  await page.goto(createShareUrl(config, origin))
  await page.getByText('Mina', { exact: true }).waitFor()
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  assert.equal(
    await page
      .getByRole('checkbox', { name: 'Carry', exact: true })
      .isChecked(),
    true,
  )
  await page.getByRole('button', { name: 'Copy', exact: true }).click()
  await page.getByText('Settings copied', { exact: true }).waitFor()

  const copied = readConfigFromUrl(
    await page.evaluate(() => navigator.clipboard.readText()),
  )
  config.exercises.at(-1).iconId = 'auto'
  for (const exercise of config.exercises) {
    exercise.selected = config.selectedExerciseIds.includes(exercise.id)
  }
  assert.deepEqual(copied, config)
})

// @verifies REQ-0016, REQ-0017, REQ-0018, REQ-0020
test('workout previews the next assignment and returns to the same setup after finishing', async (t) => {
  const page = await openPage(t, { serviceWorkers: 'block' })
  await page.clock.install()
  await page.goto(createShareUrl(trainingConfig(), origin))
  await startWorkout(page)
  await page.getByText('Rowing', { exact: true }).waitFor()

  await page.clock.fastForward(5000)
  await page.getByRole('button', { name: 'Skip Exercise' }).click()
  await page.getByText('Wall Balls', { exact: true }).waitFor()
  assert.deepEqual(
    await page.locator('.timer-actions button').allTextContents(),
    ['+5', '+10', '+20'],
  )

  await page.clock.fastForward(20_000)
  await page.getByRole('button', { name: 'Round Break', exact: true }).click()
  assert.deepEqual(
    await page.locator('.timer-actions button').allTextContents(),
    ['+30', '+60', 'Finish'],
  )
  await page.getByRole('button', { name: 'Finish' }).click()
  await page.getByRole('heading', { name: 'Strong Finish' }).waitFor()
  await page.getByRole('button', { name: 'New Workout' }).click()
  await page.getByRole('heading', { name: 'People', level: 1 }).waitFor()
  await page.getByText('Mina', { exact: true }).waitFor()
})

// @verifies REQ-0022
test('the static server revalidates the app shell and caches only fingerprinted scripts and styles as immutable', async () => {
  const shell = await fetch(origin)
  const html = await shell.text()
  const revalidation = 'no-cache, must-revalidate'
  assert.equal(shell.headers.get('cache-control'), revalidation)

  const shellAssets = [
    '/manifest.webmanifest',
    '/service-worker.js',
    '/workout/session.js',
  ]
  await Promise.all(
    shellAssets.map(async (asset) => {
      const response = await fetch(origin + asset, { method: 'HEAD' })
      assert.equal(response.status, 200)
      assert.equal(response.headers.get('cache-control'), revalidation)
    }),
  )

  const fingerprinted = html.match(
    /\.\/(?:main|styles)\.[a-f0-9]{10}\.(?:js|css)/gu,
  )
  assert.equal(fingerprinted?.length, 2)
  await Promise.all(
    fingerprinted.map(async (asset) => {
      const response = await fetch(new URL(asset, origin), { method: 'HEAD' })
      assert.equal(response.status, 200)
      assert.match(response.headers.get('cache-control'), /\bimmutable\b/u)
    }),
  )
})

// @verifies REQ-0023
test('a service worker controller change leaves the active workout and timer in place', async (t) => {
  const page = await openPage(t)
  await page.clock.install()
  await page.goto(origin)
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await page.goto(createShareUrl(trainingConfig(), origin))
  await startWorkout(page)

  await page.evaluate(() =>
    navigator.serviceWorker.dispatchEvent(new Event('controllerchange')),
  )
  await page.clock.fastForward(5000)
  await page
    .getByRole('button', { name: 'Skip Exercise' })
    .click({ timeout: 5000 })
  await page.getByText('Wall Balls', { exact: true }).waitFor({ timeout: 5000 })
  await page.clock.fastForward(20_000)
  await page.getByRole('button', { name: 'Round Break', exact: true }).click()
  await page.getByRole('button', { name: 'Finish' }).click()
  await page.evaluate(() =>
    navigator.serviceWorker.dispatchEvent(new Event('controllerchange')),
  )
  const summaryHeading = page.getByRole('heading', { name: 'Strong Finish' })
  await summaryHeading.waitFor({ timeout: 5000 })
  assert.equal(await summaryHeading.textContent(), 'Strong Finish')
})
