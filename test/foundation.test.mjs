import { readFile, readdir } from 'node:fs/promises'
import test from 'node:test'
import assert from 'node:assert/strict'

// @verifies REQ-0021, REQ-0025
test('foundation files describe a framework-free HIITBuddy shell', async () => {
  const [
    html,
    main,
    styles,
    packageJson,
    manifest,
    serviceWorker,
    icon,
    favicon,
    distHtml,
    distFiles,
    serveScript,
  ] = await Promise.all([
    readFile('src/index.html', 'utf8'),
    readFile('src/main.ts', 'utf8'),
    readFile('src/styles.css', 'utf8'),
    readFile('package.json', 'utf8'),
    readFile('src/public/manifest.webmanifest', 'utf8'),
    readFile('src/public/service-worker.js', 'utf8'),
    readFile('src/public/icon.svg', 'utf8'),
    readFile('src/public/favicon.svg', 'utf8'),
    readFile('dist/index.html', 'utf8'),
    readdir('dist'),
    readFile('scripts/serve.mjs', 'utf8'),
  ])

  const pkg = JSON.parse(packageJson)
  const parsedManifest = JSON.parse(manifest)

  assert.match(html, /<title>HIITBuddy<\/title>/u)
  assert.match(html, /manifest\.webmanifest/u)
  assert.match(html, /favicon\.ico/u)
  assert.match(html, /favicon\.svg/u)
  assert.match(html, /favicon-32\.png/u)
  assert.match(html, /apple-touch-icon\.png/u)
  assert.match(main, /HIITBuddy/u)
  assert.match(main, /serviceWorker\.register/u)
  assert.match(main, /updateViaCache:\s*(?:'none'|"none")/u)
  assert.match(main, /controllerchange/u)
  assert.match(styles, /--color-action/u)
  assert.equal(parsedManifest.name, 'HIITBuddy')
  assert.deepEqual(
    parsedManifest.icons.map((entry) => entry.src),
    ['./icon-192.png', './icon-512.png', './icon-512.png'],
  )
  assert.doesNotMatch(serviceWorker, /CACHE_NAME/u)
  assert.doesNotMatch(serviceWorker, /registration\.unregister/u)
  assert.match(serviceWorker, /caches\.keys/u)
  assert.doesNotMatch(serviceWorker, /cache:\s*(?:'no-store'|"no-store")/u)
  assert.match(serviceWorker, /skipWaiting/u)
  assert.match(icon, /HIITBuddy App Icon/u)
  assert.match(favicon, /HIITBuddy Favicon/u)
  assert.deepEqual(pkg.dependencies ?? {}, {})
  assert.equal(pkg.scripts.build, 'node scripts/build.mjs')
  assert.equal(pkg.scripts.start, 'node scripts/serve.mjs')
  assert.match(
    serveScript,
    /(?:'\.png'|"\.png"),\s*(?:'image\/png'|"image\/png")/u,
  )
  assert.match(serveScript, /public, max-age=31536000, immutable/u)
  assert.match(serveScript, /no-cache, must-revalidate/u)
  assert.match(distHtml, /styles\.[0-9a-f]{10}\.css/u)
  assert.match(distHtml, /main\.[0-9a-f]{10}\.js/u)
  assert.ok(distFiles.some((file) => /^styles\.[0-9a-f]{10}\.css$/u.test(file)))
  assert.ok(distFiles.some((file) => /^main\.[0-9a-f]{10}\.js$/u.test(file)))
  assert.ok(
    distFiles.some((file) => /^main\.[0-9a-f]{10}\.js\.map$/u.test(file)),
  )
  assert.ok(!distFiles.includes('main.js'))
  assert.ok(!distFiles.includes('styles.css'))
})
