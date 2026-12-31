import type { biguint, uint64 } from '@algorandfoundation/algorand-typescript'
import {
  assert,
  BigUint,
  Bytes,
  Contract,
  contract,
  FalconConfigurations,
  logicsig,
  LogicSig,
  MlDsaConfigurations,
  op,
} from '@algorandfoundation/algorand-typescript'

@logicsig({ name: 'AVM14SIG', avmVersion: 14 })
export class Avm14Sig extends LogicSig {
  program(): uint64 {
    // From AVM 14 a LogicSig is rejected if any of its args is not read, so this read must not be optimized away
    op.arg(0)
    return op.sumhash512(Bytes()).length
  }
}

@contract({ name: 'AVM14Contract', avmVersion: 14 })
export class Avm14Contract extends Contract {
  testBmodexp() {
    assert(op.bmodexp(BigUint(2), BigUint(10), BigUint(1000)) === 24n)
  }

  testLargeBiguint(a: uint64) {
    const max: biguint = 2n ** 32768n - 1n
    const factor = BigUint(2n ** 4000n)
    const big: biguint = BigUint(a) * factor
    assert(big < max)
    assert(big / factor === BigUint(a))
  }

  testFalconVerify() {
    assert(!op.falconVerify(Bytes(), Bytes(), op.bzero(1793)))
    assert(!op.falconVerify(FalconConfigurations.FalconDet1024, Bytes(), Bytes(), op.bzero(1793)))
    assert(!op.falconVerify(FalconConfigurations.FalconDet512, Bytes(), Bytes(), op.bzero(897)))
  }

  testMldsaVerify() {
    assert(!op.mldsaVerify(MlDsaConfigurations.MLDSA44, Bytes(), op.bzero(2420), op.bzero(1312), Bytes()))
    assert(!op.mldsaVerify(MlDsaConfigurations.MLDSA65, Bytes(), op.bzero(3309), op.bzero(1952), Bytes()))
  }

  testSumhash512() {
    assert(op.sumhash512(Bytes()) !== op.sumhash512(Bytes('a')))
  }
}

@contract({ name: 'AVM12FalconContract', avmVersion: 12 })
export class Avm12FalconContract extends Contract {
  testFalconVerify() {
    // Before AVM 14 falcon_verify is emitted without an immediate
    assert(!op.falconVerify(FalconConfigurations.FalconDet1024, Bytes(), Bytes(), op.bzero(1793)))
  }
}
