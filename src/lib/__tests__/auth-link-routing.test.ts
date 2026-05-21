import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'

function collectSourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const fullPath = path.join(dir, entry)
    const stats = statSync(fullPath)

    if (stats.isDirectory()) {
      return collectSourceFiles(fullPath)
    }

    return /\.(ts|tsx)$/.test(entry) ? [fullPath] : []
  })
}

describe('auth link routing', () => {
  it('keeps /auth pages outside next-intl locale routing', () => {
    const srcRoot = path.join(process.cwd(), 'src')
    const offenders = collectSourceFiles(srcRoot)
      .filter((file) => !file.includes(`${path.sep}src${path.sep}app${path.sep}auth${path.sep}`))
      .flatMap((file) => {
        const source = readFileSync(file, 'utf8')
        const relative = path.relative(process.cwd(), file)
        const findings: string[] = []
        const importsI18nLink =
          /import\s*\{[^}]*\bLink\b[^}]*\}\s*from\s*['"]@\/i18n\/navigation['"]/.test(source)
        const importsI18nRouter =
          /import\s*\{[^}]*\buseRouter\b[^}]*\}\s*from\s*['"]@\/i18n\/navigation['"]/.test(source)

        if (
          importsI18nLink &&
          /<Link\b[^>]*href=["']\/auth\//.test(source)
        ) {
          findings.push(`${relative} renders /auth with next-intl Link`)
        }

        if (
          importsI18nRouter &&
          /router\.(push|replace)\(\s*["']\/auth\//.test(source)
        ) {
          findings.push(`${relative} routes /auth with next-intl router`)
        }

        return findings
      })

    expect(offenders).toEqual([])
  })
})
