
import { spawn } from "child_process"

import {
  writeFileSync,
  unlinkSync
} from "fs"

import { tmpdir } from "os"

import { join } from "path"

import { randomUUID } from "crypto"

function runProcess(
  command,
  args,
  filepath,
  stdin,
  timeoutMs = 10000
) {

  return new Promise((resolve) => {

    // IMPORTANT:
    // shell:false fixes Windows path issue

    const proc = spawn(
      command,
      args,
      {
        timeout: timeoutMs,
        shell: false
      }
    )

    let stdout = ""
    let stderr = ""

    // STDIN SUPPORT
    if (stdin) {

      proc.stdin.write(stdin)

    }

    proc.stdin.end()

    proc.stdout.on(
      "data",
      (data) => {

        stdout += data.toString()

      }
    )

    proc.stderr.on(
      "data",
      (data) => {

        stderr += data.toString()

      }
    )

    proc.on(
      "close",
      () => {

        try {

          unlinkSync(filepath)

        } catch (_) {}

        resolve(
          stdout ||
          stderr ||
          "No Output"
        )

      }
    )

    proc.on(
      "error",
      (err) => {

        try {

          unlinkSync(filepath)

        } catch (_) {}

        resolve(
          `Error: ${err.message}`
        )

      }
    )

  })
}

// =======================================
// JAVASCRIPT EXECUTOR
// =======================================

export async function executeJavaScript(
  code,
  stdin = ""
) {

  const filepath = join(
    tmpdir(),
    `codeplay_${randomUUID()}.js`
  )

  writeFileSync(
    filepath,
    code,
    "utf-8"
  )

  // process.execPath automatically uses installed Node.js

  return runProcess(
    process.execPath,
    [filepath],
    filepath,
    stdin
  )
}

// =======================================
// PYTHON EXECUTOR
// =======================================

export async function executePython(
  code,
  stdin = ""
) {

  const filepath = join(
    tmpdir(),
    `codeplay_${randomUUID()}.py`
  )

  writeFileSync(
    filepath,
    code,
    "utf-8"
  )

  try {

    return await runProcess(
      "python",
      [filepath],
      filepath,
      stdin
    )

  } catch {

    return await runProcess(
      "python3",
      [filepath],
      filepath,
      stdin
    )

  }
}

// =======================================
// PHP EXECUTOR
// =======================================

export async function executePHP(
  code,
  stdin = ""
) {

  const filepath = join(
    tmpdir(),
    `codeplay_${randomUUID()}.php`
  )

  writeFileSync(
    filepath,
    code,
    "utf-8"
  )

  return runProcess(
    "php",
    [filepath],
    filepath,
    stdin
  )
}