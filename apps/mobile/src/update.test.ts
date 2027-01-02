import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isNewer, releaseFrom, VERSION } from './update.ts'

const file = 'https://github.com/JoshuaMart/OpenTrame/releases/download/v0.2.0/opentrame-0.2.0.apk'
const answer = (tag: unknown, ...urls: unknown[]) => ({ tag_name: tag, assets: urls.map((url) => ({ browser_download_url: url })) })

test('versions are compared as numbers', () => {
  assert.ok(isNewer('0.10.0', '0.9.9') && isNewer('1.0.0', '0.99.99') && isNewer('0.1.2', '0.1.1'))
  assert.ok(!isNewer('0.1.1', '0.1.1') && !isNewer('0.1.0', '0.1.1') && !isNewer('next', '0.1.1'))
  assert.ok(isNewer('999.0.0', VERSION))
})

test('a release gives its APK and its page', () =>
  assert.deepEqual(releaseFrom(answer('v0.2.0', `${file}.sha256`, file)), { version: '0.2.0', file, page: 'https://github.com/JoshuaMart/OpenTrame/releases/tag/v0.2.0' }))

test('a release is still found once the repository has its new name', () => {
  const renamed = 'https://github.com/JoshuaMart/LibreAnglais/releases/download/v0.5.0/libreanglais-0.5.0.apk'
  assert.deepEqual(releaseFrom(answer('v0.5.0', renamed)), { version: '0.5.0', file: renamed, page: 'https://github.com/JoshuaMart/LibreAnglais/releases/tag/v0.5.0' })
})

test('nothing is offered without an APK of this project', () => {
  const others = [
    null, {}, { message: 'Not Found' }, answer('v0.2.0'), answer('v0.2.0', null, 3), answer('latest', file), answer('v0.3.0', file),
    answer('v0.2.0', 'https://example.com/opentrame-0.2.0.apk'), answer('v0.2.0', 'https://github.com/JoshuaMart/OpenTrame.example.com/releases/download/v0.2.0/a.apk'), answer('v0.2.0', 'https://github.com/Someone/LibreAnglais/releases/download/v0.2.0/a.apk'), answer('v0.2.0', 'https://github.com/JoshuaMart/LibreAnglais2/releases/download/v0.2.0/a.apk'),
    answer('v0.2.0', 'javascript:alert(1)//.apk'),
  ]
  for (const other of others) assert.equal(releaseFrom(other), null, JSON.stringify(other))
})
