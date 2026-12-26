"use client";

import { AnimatePresence, motion } from "framer-motion";
import { DNCL2Program, Value, BaseOperation } from "@/types/program";
import { cloneProgram, getBySelector, updateBySelector } from "@/functions/programMutator";
import { NO_ARG_FUNCTIONS, OPERATOR_LABELS, VALUE_FUNCTION_LABELS } from "@/const/dncl2";

export type ValueEditorTarget = {
  valueSelector: Array<string | number>;
  availableVariables: { [id: string]: string };
  kind: "value" | "operator" | "function";
};

type Props = {
  target: ValueEditorTarget | null;
  onClose: () => void;
  program: DNCL2Program;
  setProgram: (program: DNCL2Program) => void;
};

const QUICK_OPERATORS: Array<{ op: BaseOperation; label: string }> = [
  { op: "add", label: "+ 足す" },
  { op: "subtract", label: "- 引く" },
  { op: "multiply", label: "* 掛ける" },
  { op: "divide", label: "/ 割る" },
  { op: "int-divide", label: "÷ 整数の商" },
  { op: "modulo", label: "% 余り" },
  { op: "power", label: "** べき乗" },
  { op: "equal", label: "== 等しい" },
  { op: "not-equal", label: "!= 等しくない" },
  { op: "smaller", label: "< 未満" },
  { op: "bigger", label: "> より大きい" },
  { op: "smaller-equal", label: "<= 以下" },
  { op: "bigger-equal", label: ">= 以上" },
  { op: "and", label: "and かつ" },
  { op: "or", label: "or または" },
];

const ValueEditorSheet = ({ target, onClose, program, setProgram }: Props) => {
  const currentValue: Value | undefined = target
    ? getBySelector(program, target.valueSelector)
    : undefined;

  const replaceValue = (nextValue: Value) => {
    if (!target) return;
    setProgram(updateBySelector(program, target.valueSelector, nextValue));
    onClose();
  };

  const wrapWithOperation = (operation: BaseOperation) => {
    if (!target || !currentValue) return;
    const left = cloneProgram(currentValue);
    const right: Value =
      operation === "and" || operation === "or"
        ? { operation: "equal", values: [{ type: "number", value: "1" }, { type: "number", value: "1" }] }
        : { type: "number", value: "1" };
    replaceValue({
      operation,
      values: [left, right],
    } as Value);
  };

  const wrapWithNot = () => {
    if (!target || !currentValue) return;
    replaceValue({
      operation: "not",
      value: cloneProgram(currentValue),
    });
  };

  const wrapWithFunction = (funcId: string) => {
    if (!target || !currentValue) return;
    if (NO_ARG_FUNCTIONS.has(funcId)) {
      replaceValue({
        operation: "function",
        id: funcId,
      });
      return;
    }
    replaceValue({
      operation: "function",
      id: funcId,
      arg: cloneProgram(currentValue),
    });
  };

  const varIds = target ? Object.keys(target.availableVariables) : [];
  const arrayVarId = target
    ? varIds.find((id) => /^[A-Z]/.test(target.availableVariables[id])) || varIds[0]
    : undefined;
  const isBinaryOp = Boolean(currentValue && "values" in currentValue);
  const isNotOp = Boolean(currentValue && "operation" in currentValue && currentValue.operation === "not");
  const isFuncOp = Boolean(currentValue && "operation" in currentValue && currentValue.operation === "function");

  return (
    <AnimatePresence>
      {target && currentValue && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/30"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="w-full max-w-2xl bg-2 rounded-t-3xl p-5 shadow-2xl max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b">
              <h2 className="font-bold text-lg">値・式の変更</h2>
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1 text-sm rounded-xl bg-3"
              >
                閉じる
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold text-gray-500 mb-2">値の種類を変更</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => replaceValue({ type: "number", value: "0" })}
                    className="px-3 py-1.5 rounded-xl text-sm text-number bg-number/10"
                  >
                    数値
                  </button>
                  <button
                    type="button"
                    onClick={() => replaceValue({ type: "string", value: "文字" })}
                    className="px-3 py-1.5 rounded-xl text-sm text-string bg-string/10"
                  >
                    文字列
                  </button>
                  <button
                    type="button"
                    onClick={() => replaceValue({ type: "array", value: "10, 20, 30" })}
                    className="px-3 py-1.5 rounded-xl text-sm text-variable bg-variable/10"
                  >
                    配列 [...]
                  </button>
                  <button
                    type="button"
                    onClick={() => replaceValue({ type: "input" })}
                    className="px-3 py-1.5 rounded-xl text-sm text-reserved bg-reserved/10"
                  >
                    【外部からの入力】
                  </button>
                  {varIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => replaceValue({ operation: "variable", id: varIds[0] })}
                      className="px-3 py-1.5 rounded-xl text-sm text-variable bg-variable/10"
                    >
                      変数 ({target.availableVariables[varIds[0]]})
                    </button>
                  )}
                  {arrayVarId && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          replaceValue({
                            operation: "array-access",
                            id: arrayVarId,
                            indices: [{ type: "number", value: "0" }],
                          })
                        }
                        className="px-3 py-1.5 rounded-xl text-sm text-variable bg-variable/10"
                      >
                        配列要素 ({target.availableVariables[arrayVarId]}[i])
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          replaceValue({
                            operation: "array-access",
                            id: arrayVarId,
                            indices: [
                              { type: "number", value: "0" },
                              { type: "number", value: "0" },
                            ],
                          })
                        }
                        className="px-3 py-1.5 rounded-xl text-sm text-variable bg-variable/10"
                      >
                        2次元配列要素 ({target.availableVariables[arrayVarId]}[i, j])
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-gray-500 mb-2">演算にする</p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_OPERATORS.map(({ op, label }) => (
                    <button
                      key={op}
                      type="button"
                      onClick={() => wrapWithOperation(op)}
                      className="px-3 py-1.5 rounded-xl text-sm bg-3"
                    >
                      {label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={wrapWithNot}
                    className="px-3 py-1.5 rounded-xl text-sm text-reserved bg-reserved/10"
                  >
                    not 否定
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-gray-500 mb-2">関数</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(VALUE_FUNCTION_LABELS).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => wrapWithFunction(id)}
                      className="px-3 py-1.5 rounded-xl text-sm text-yellow-600 dark:text-function bg-function/20"
                    >
                      {NO_ARG_FUNCTIONS.has(id) ? `${label}()` : `${label}(...)`}
                    </button>
                  ))}
                </div>
              </div>

              {(isBinaryOp || isNotOp || isFuncOp) && (
                <div className="pt-2 border-t">
                  <p className="text-xs font-bold text-gray-500 mb-2">式の解除</p>
                  <div className="flex flex-wrap gap-2">
                    {isBinaryOp && "values" in currentValue && (
                      <>
                        <button
                          type="button"
                          onClick={() => replaceValue(cloneProgram(currentValue.values[0]))}
                          className="px-3 py-1.5 rounded-xl text-sm text-danger bg-danger/10"
                        >
                          演算({OPERATOR_LABELS[currentValue.operation]})を解除して左辺を残す
                        </button>
                        <button
                          type="button"
                          onClick={() => replaceValue(cloneProgram(currentValue.values[1]))}
                          className="px-3 py-1.5 rounded-xl text-sm text-danger bg-danger/10"
                        >
                          演算({OPERATOR_LABELS[currentValue.operation]})を解除して右辺を残す
                        </button>
                      </>
                    )}
                    {isNotOp && "operation" in currentValue && currentValue.operation === "not" && (
                      <button
                        type="button"
                        onClick={() => replaceValue(cloneProgram(currentValue.value))}
                        className="px-3 py-1.5 rounded-xl text-sm text-danger bg-danger/10"
                      >
                        not を解除
                      </button>
                    )}
                    {isFuncOp && "arg" in currentValue && currentValue.arg && (
                      <button
                        type="button"
                        onClick={() => replaceValue(cloneProgram(currentValue.arg!))}
                        className="px-3 py-1.5 rounded-xl text-sm text-danger bg-danger/10"
                      >
                        関数を解除して引数だけ残す
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ValueEditorSheet;
