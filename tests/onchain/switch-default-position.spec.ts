import { describe } from 'vitest'
import { createBaseTestFixture } from './util/test-fixture'

describe('switch default position', () => {
  const test = createBaseTestFixture({ paths: 'tests/approvals/switch-default-position.algo.ts', contracts: ['SwitchDefaultPosition'] })

  test('runs', async ({ SwitchDefaultPositionInvoker }) => {
    await SwitchDefaultPositionInvoker.send()
  })
})
