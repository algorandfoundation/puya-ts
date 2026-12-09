import type ts from 'typescript'
import { nodeFactory } from '../../awst/node-factory'
import type { Expression, LValue } from '../../awst/nodes'
import { BinaryBooleanOperator } from '../../awst/nodes'
import type { SourceLocation } from '../../awst/source-location'
import type { PType, PTypeOrClass } from '../ptypes'
import { BooleanExpressionBuilder } from './boolean-expression-builder'
import type { BuilderBinaryOp, BuilderComparisonOp, BuilderUnaryOp, InstanceBuilder, NodeBuilder } from './index'
import { WrappingInstanceBuilder } from './index'
import { createConditionalExpression } from './literal/conditional-expression-builder'

/**
 * Represents both `a || b` and `a && b`:
 * - Consuming it via `boolEval` (`if`, `while`, `!`, etc) will bool eval each
 *   argument allowing for mixed operand types.
 * - Regular value usage will have the "ternary semantics" of the typescript
 *   expression. This forces operands to share the same ptype.
 */
export class LogicalExpressionBuilder extends WrappingInstanceBuilder {
  readonly isConstant = false
  #value: InstanceBuilder | undefined

  private readonly left: InstanceBuilder
  private readonly right: InstanceBuilder
  private readonly op: BinaryBooleanOperator
  private readonly _ptype: PType

  constructor({
    left,
    right,
    op,
    ptype,
    sourceLocation,
  }: {
    left: InstanceBuilder
    right: InstanceBuilder
    op: BinaryBooleanOperator
    ptype: PType
    sourceLocation: SourceLocation
  }) {
    super(sourceLocation)
    this.left = left
    this.right = right
    this.op = op
    this._ptype = ptype
  }

  get ptype(): PType {
    return this._ptype
  }

  private get value(): InstanceBuilder {
    return (this.#value ??= this.buildValue())
  }

  /**
   * `lhs` is evaluated once and we have two possible cases depending on the
   * operator:
   * - `lhs || rhs` becomes `lhs ? lhs : rhs`
   * - `lhs && rhs` becomes `lhs ? rhs : lhs`
   */
  private buildValue(): InstanceBuilder {
    const leftSingle = this.left.singleEvaluation()
    const isOr = this.op === BinaryBooleanOperator.or
    return createConditionalExpression({
      sourceLocation: this.sourceLocation,
      condition: leftSingle.boolEval(leftSingle.sourceLocation),
      whenTrue: isOr ? leftSingle : this.right,
      whenFalse: isOr ? this.right : leftSingle,
      ptype: this.ptype,
    })
  }

  boolEval(sourceLocation: SourceLocation, negate = false): Expression {
    return new BooleanExpressionBuilder(
      nodeFactory.booleanBinaryOperation({
        left: this.left.boolEval(this.left.sourceLocation),
        right: this.right.boolEval(this.right.sourceLocation),
        op: this.op,
        sourceLocation: this.sourceLocation,
      }),
    ).boolEval(sourceLocation, negate)
  }

  checkForUnclonedMutables(scenario: string): boolean {
    return this.left.checkForUnclonedMutables(scenario) || this.right.checkForUnclonedMutables(scenario)
  }

  resolve(): Expression {
    return this.value.resolve()
  }
  resolveLValue(): LValue {
    return this.value.resolveLValue()
  }
  resolvableToPType(ptype: PTypeOrClass): boolean {
    return this.value.resolvableToPType(ptype)
  }
  resolveToPType(ptype: PTypeOrClass): InstanceBuilder {
    return this.value.resolveToPType(ptype)
  }
  singleEvaluation(): InstanceBuilder {
    return this.value.singleEvaluation()
  }
  toBytes(sourceLocation: SourceLocation): InstanceBuilder {
    return this.value.toBytes(sourceLocation)
  }
  toString(sourceLocation: SourceLocation): Expression {
    return this.value.toString(sourceLocation)
  }
  prefixUnaryOp(op: BuilderUnaryOp, sourceLocation: SourceLocation): InstanceBuilder {
    return this.value.prefixUnaryOp(op, sourceLocation)
  }
  postfixUnaryOp(op: BuilderUnaryOp, sourceLocation: SourceLocation): InstanceBuilder {
    return this.value.postfixUnaryOp(op, sourceLocation)
  }
  compare(other: InstanceBuilder, op: BuilderComparisonOp, sourceLocation: SourceLocation): InstanceBuilder {
    return this.value.compare(other, op, sourceLocation)
  }
  binaryOp(other: InstanceBuilder, op: BuilderBinaryOp, sourceLocation: SourceLocation): InstanceBuilder {
    return this.value.binaryOp(other, op, sourceLocation)
  }
  iterate(sourceLocation: SourceLocation): Expression {
    return this.value.iterate(sourceLocation)
  }
  augmentedAssignment(other: InstanceBuilder, op: BuilderBinaryOp, sourceLocation: SourceLocation): InstanceBuilder {
    return this.value.augmentedAssignment(other, op, sourceLocation)
  }
  call(args: ReadonlyArray<NodeBuilder>, typeArgs: ReadonlyArray<PType>, sourceLocation: SourceLocation<ts.CallExpression>): NodeBuilder {
    return this.value.call(args, typeArgs, sourceLocation)
  }
  newCall(args: ReadonlyArray<NodeBuilder>, typeArgs: ReadonlyArray<PType>, sourceLocation: SourceLocation): InstanceBuilder {
    return this.value.newCall(args, typeArgs, sourceLocation)
  }
  taggedTemplate(
    head: string,
    spans: ReadonlyArray<readonly [InstanceBuilder, string]>,
    typeArgs: ReadonlyArray<PType>,
    sourceLocation: SourceLocation,
  ): InstanceBuilder {
    return this.value.taggedTemplate(head, spans, typeArgs, sourceLocation)
  }
  hasProperty(name: string): boolean {
    return this.value.hasProperty(name)
  }
  memberAccess(name: string, sourceLocation: SourceLocation): NodeBuilder {
    return this.value.memberAccess(name, sourceLocation)
  }
  indexAccess(index: InstanceBuilder | bigint, sourceLocation: SourceLocation): NodeBuilder {
    return this.value.indexAccess(index, sourceLocation)
  }
}
