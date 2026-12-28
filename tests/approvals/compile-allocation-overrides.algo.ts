import { assert, compile, Contract, itxn, op } from '@algorandfoundation/algorand-typescript'
import { methodSelector } from '@algorandfoundation/algorand-typescript/arc4'
import { HelloTemplate } from './precompiled-apps.algo'

export class CompileAllocationOverrides extends Contract {
  test_allocation_overrides() {
    // globalBytes is intentionally not overridden, it should keep the total declared by HelloTemplate
    const compiled = compile(HelloTemplate, {
      templateVars: { GREETING: 'hey' },
      extraProgramPages: 1,
      globalUints: 2,
      localUints: 3,
      localBytes: 4,
    })

    const app = itxn
      .applicationCall({
        appArgs: [methodSelector('create()void')],
        approvalProgram: compiled.approvalProgram,
        clearStateProgram: compiled.clearStateProgram,
        extraProgramPages: compiled.extraProgramPages,
        globalNumUint: compiled.globalUints,
        globalNumBytes: compiled.globalBytes,
        localNumUint: compiled.localUints,
        localNumBytes: compiled.localBytes,
      })
      .submit().createdApp

    assert(op.AppParams.appExtraProgramPages(app)[0] === 1, 'extraProgramPages should be overridden')
    assert(op.AppParams.appGlobalNumUint(app)[0] === 2, 'globalUints should be overridden')
    assert(op.AppParams.appGlobalNumByteSlice(app)[0] === 1, 'globalBytes should not be overridden')
    assert(op.AppParams.appLocalNumUint(app)[0] === 3, 'localUints should be overridden')
    assert(op.AppParams.appLocalNumByteSlice(app)[0] === 4, 'localBytes should be overridden')
  }
}
