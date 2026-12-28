import { algo } from '@algorandfoundation/algokit-utils'
import { describe } from 'vitest'
import { createArc4TestFixture } from './util/test-fixture'

describe('compile allocation overrides', () => {
  const test = createArc4TestFixture({
    paths: 'tests/approvals/compile-allocation-overrides.algo.ts',
    contracts: { CompileAllocationOverrides: { funding: algo(5) } },
  })

  test('overrides are applied to the matching fields only', async ({ appClientCompileAllocationOverrides }) => {
    await appClientCompileAllocationOverrides.send.call({ method: 'test_allocation_overrides', extraFee: algo(1) })
  })
})
