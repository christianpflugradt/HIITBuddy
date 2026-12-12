import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createInterface } from 'node:readline'

const useProcessGroups = process.platform !== 'win32'
const readyLine =
  /^HIITBuddy static server listening on http:\/\/127\.0\.0\.1:(?<port>\d+)$/u
const runTimeoutMs = 5 * 60_000

const signalChild = (child, signal) => {
  if (!child?.pid) {
    return
  }
  try {
    if (useProcessGroups) {
      process.kill(-child.pid, signal)
    } else {
      child.kill(signal)
    }
  } catch (error) {
    if (error.code !== 'ESRCH') {
      throw error
    }
  }
}

const readServerPort = async (child) => {
  const lines = createInterface({ input: child.stdout })
  try {
    const [line] = await Promise.race([
      once(lines, 'line', { signal: AbortSignal.timeout(10_000) }),
      once(child, 'exit').then(([code, signal]) => {
        throw new Error(
          `Static server exited before listening (${signal ?? code}).`,
        )
      }),
    ])
    const port = readyLine.exec(line)?.groups.port
    if (!port || port === '0') {
      throw new Error(`Unexpected static server output: ${line}`)
    }
    return port
  } finally {
    lines.close()
  }
}

const serverEnv = { ...process.env }
serverEnv.PORT = '0'
const server = spawn(
  process.execPath,
  ['scripts/serve.mjs', '--verification'],
  {
    detached: useProcessGroups,
    env: serverEnv,
    stdio: ['pipe', 'pipe', 'inherit'],
  },
)
let verification

const stopServer = () => signalChild(server, 'SIGKILL')
const interrupt = (exitCode, signal) => {
  signalChild(verification, signal)
  process.exit(exitCode)
}

process.once('exit', stopServer)
process.once('SIGINT', () => interrupt(130, 'SIGINT'))
process.once('SIGTERM', () => interrupt(143, 'SIGTERM'))
const timeout = setTimeout(() => {
  process.stderr.write('Browser verification exceeded its five-minute limit.\n')
  interrupt(124, 'SIGKILL')
}, runTimeoutMs)

try {
  const verificationEnv = { ...process.env }
  verificationEnv.PORT = await readServerPort(server)
  verification = spawn(process.execPath, process.argv.slice(2), {
    detached: useProcessGroups,
    env: verificationEnv,
    stdio: 'inherit',
  })
  const [code] = await once(verification, 'exit')
  process.exitCode = code ?? 1
} finally {
  clearTimeout(timeout)
  process.off('exit', stopServer)
  stopServer()
}
