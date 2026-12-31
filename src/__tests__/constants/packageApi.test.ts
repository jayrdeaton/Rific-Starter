import { existsSync, readFileSync } from 'fs'
import { join } from 'path'

import { type ApiGroup, PACKAGE_API } from '@/constants/packageApi'

const { dependencies } = JSON.parse(readFileSync('package.json', 'utf8'))
const INSTALLED = Object.keys(dependencies)
  .filter((name) => name.startsWith('@rific/'))
  .map((name) => name.slice('@rific/'.length))

// The names a package's built files export, which are the values alone: types are gone from them
function exportsOf(name: string): string[] {
  const folder = join('node_modules/@rific', name)
  const { exports: entries } = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'))
  const files = Object.values<{ import?: string | { default: string }; default?: string }>(entries).flatMap((entry) => {
    const file = typeof entry.import === 'object' ? entry.import.default : (entry.import ?? entry.default)
    return file?.endsWith('.mjs') || file?.endsWith('.js') ? [join(folder, file)] : []
  })
  const names = files
    .filter((file) => existsSync(file))
    .flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/export\s*\{([^}]*)\}/g)].flatMap(([, list]) =>
        list.split(',').map(
          (item) =>
            item
              .trim()
              .split(/\s+as\s+/)
              .pop() ?? ''
        )
      )
    )
  return [...new Set(names.filter(Boolean))].sort()
}

describe('the API of each package', () => {
  it('covers every installed @rific package', () => {
    expect(Object.keys(PACKAGE_API).sort()).toEqual(INSTALLED.sort())
  })

  it.each(Object.entries<readonly ApiGroup[]>(PACKAGE_API))('lists everything %s exports, once', (name, groups) => {
    const listed = groups.flatMap(({ items }) => items.flatMap(({ names }) => names.split(', ')))
    const exported = exportsOf(name)
    expect(exported).not.toEqual([])
    expect(listed.sort()).toEqual(exported)
  })
})
