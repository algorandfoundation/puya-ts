const algoTsPackage = '@algorandfoundation/algorand-typescript'

/** Maximum length of a bytes value on the AVM */
const maxBytesLength = 4096
/** Maximum size of a single application program page */
const maxAppPageSize = 2048
/** Maximum value of an application's ExtraProgramPages field */
const maxExtraAppPages = 7
/** Combined maximum size of an application's approval and clear state programs */
const maxAppTotalProgramSize = (1 + maxExtraAppPages) * maxAppPageSize
/** Number of AVM values (bytes) required to hold a maximally sized program */
const maxProgramPageValues = Math.ceil(maxAppTotalProgramSize / maxBytesLength)

export const Constants = {
  algoTsPackage,
  moduleNames: {
    tslib: 'lib.d.ts',
    typescript: {
      decorators: 'typescript/lib/lib.decorators.d.ts',
      es5: 'typescript/lib/lib.es5.d.ts',
      generator: 'typescript/lib/lib.es2015.generator.d.ts',
      iterable: 'typescript/lib/lib.es2015.iterable.d.ts',
    },
    polytype: 'polytype/lib/polytype-module.d.ts',
    algoTs: {
      arc28: `${algoTsPackage}/arc-28.d.ts`,
      arc4: {
        index: `${algoTsPackage}/arc4/index.d.ts`,
        encodedTypes: `${algoTsPackage}/arc4/encoded-types.d.ts`,
        c2c: `${algoTsPackage}/arc4/c2c.d.ts`,
      },
      arrays: `${algoTsPackage}/arrays.d.ts`,
      baseContract: `${algoTsPackage}/base-contract.d.ts`,
      box: `${algoTsPackage}/box.d.ts`,
      compiled: `${algoTsPackage}/compiled.d.ts`,
      itxn: `${algoTsPackage}/itxn.d.ts`,
      itxnCompose: `${algoTsPackage}/itxn-compose.d.ts`,
      gtxn: `${algoTsPackage}/gtxn.d.ts`,
      logicSig: `${algoTsPackage}/logic-sig.d.ts`,
      referenceArray: `${algoTsPackage}/reference-array.d.ts`,
      onCompleteAction: `${algoTsPackage}/on-complete-action.d.ts`,
      op: `${algoTsPackage}/op.d.ts`,
      primitives: `${algoTsPackage}/primitives.d.ts`,
      reference: `${algoTsPackage}/reference.d.ts`,
      state: `${algoTsPackage}/state.d.ts`,
      templateVar: `${algoTsPackage}/template-var.d.ts`,
      transactions: `${algoTsPackage}/transactions.d.ts`,
      util: `${algoTsPackage}/util.d.ts`,
      mutableObject: `${algoTsPackage}/mutable-object.d.ts`,
    },
    puyaTs: 'puya-ts',
  },

  symbolNames: {
    approvalProgramMethodName: 'approvalProgram',
    clearStateProgramMethodName: 'clearStateProgram',
    readonlyDecoratorName: 'arc4.readonly',
    arc4BareDecoratorName: 'arc4.baremethod',
    arc4AbiDecoratorName: 'arc4.abimethod',
    contractOptionsDecoratorName: 'contract',
    logicSigOptionsDecoratorName: 'logicsig',
    constructorMethodName: 'constructor',
    logicSigProgramMethodName: 'program',
    defaultCreateMethodName: '__algots__.defaultCreate',
    conventionalRouting: {
      closeOutOfApplicationMethodName: 'closeOutOfApplication',
      createApplicationMethodName: 'createApplication',
      deleteApplicationMethodName: 'deleteApplication',
      optInToApplicationMethodName: 'optInToApplication',
      updateApplicationMethodName: 'updateApplication',
    },
  },

  algo: {
    arc4: {
      logPrefixHex: '151F7C75',
    },
    addressLength: 32,
    encodedAddressLength: 58,
    maxTransactionGroupSize: 16,
    maxBytesLength,
    maxAppPageSize,
    maxExtraAppPages,
    maxAppTotalProgramSize,
    maxProgramPageValues,
    zeroAddressB32: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAY5HFKQ',
  },

  supportedAvmVersions: [10n, 11n, 12n, 13n, 14n],
  targetedPuyaVersion: '5.10.1',
  puyaGithubRepo: 'algorandfoundation/puya',
  minNodeVersion: '22.11.0',
  languageServerSource: 'puyats',
} as const

export type SupportedAvmVersion = (typeof Constants.supportedAvmVersions)[number]
