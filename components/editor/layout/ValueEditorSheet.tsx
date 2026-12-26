"use client";

import { AnimatePresence, motion } from "framer-motion";
import { DNCL2Program, Value, BaseOperation } from "@/types/program";
import { cloneProgram, getBySelector, updateBySelector } from "@/functions/programMutator";
import { OPERATOR_LABELS, VALUE_FUNCTION_LABELS } from "@/const/dncl2";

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
  { op: "multiply", label: "× 掛ける" },
  { op: "divide", label: "/ 割る" },
  { op: "int-divide", label: "÷ 商" },
  { op: "modulo", label: "% 余り" },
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
        ? { type: "boolean", value: "true" }
        : { type: "number", value: "1" };
    replaceValue({
      operation,
      values: [left, right],
    } as Value);
  };

  const wrapWithFunction = (funcId: string) => {
    if (!target || !currentValue) return;
    replaceValue({
      operation: "function",
      id: funcId,
      arg: cloneProgram(currentValue),
    });
  };

  const varIds = target ? Object.keys(target.availableVariables) : [];
  const isBinaryOp = Boolean(currentValue && "values" in currentValue);
  const isFuncOp = Boolean(currentValue && "operation" in currentValue && currentValue.operation === "function");

  return (
    <AnimatePresence>
      {target && currentValue && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 backdrop-blur-[1px]"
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
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="font-bold text-lg">値・式の変更</h2>
              <button
                onClick={onClose}
                className="px-3 py-1 text-sm rounded-lg bg-3 hover:opacity-80"
              >
                閉じる
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">
                  値の種類を変更
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => replaceValue({ type: "number", value: "0" })}
                    className="px-3 py-1.5 rounded-xl text-sm font-bold text-number bg-number/15 hover:bg-number/25"
                  >
                    数値
                  </button>
                  <button
                    onClick={() => replaceValue({ type: "string", value: "文字" })}
                    className="px-3 py-1.5 rounded-xl text-sm font-bold text-string bg-string/15 hover:bg-string/25"
                  >
                    文字列
                  </button>
                  <button
                    onClick={() => replaceValue({ type: "boolean", value: "true" })}
                    className="px-3 py-1.5 rounded-xl text-sm font-bold text-boolean bg-boolean/15 hover:bg-boolean/25"
                  >
                    真偽値 (True/False)
                  </button>
                  {varIds.length > 0 && (
                    <button
                      onClick={() => replaceValue({ operation: "variable", id: varIds[0] })}
                      className="px-3 py-1.5 rounded-xl text-sm font-bold text-variable bg-variable/15 hover:bg-variable/25"
                    >
                      変数 ({target.availableVariables[varIds[0]]})
                    </button>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">
                  この値を左辺にして計算・比較式にする
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_OPERATORS.map(({ op, label }) => (
                    <button
                      key={op}
                      onClick={() => wrapWithOperation(op)}
                      className="px-3 py-1.5 rounded-xl text-sm font-bold bg-3 hover:bg-gray-300 dark:hover:bg-gray-600"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">
                  関数で包む
                </p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(VALUE_FUNCTION_LABELS).map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => wrapWithFunction(id)}
                      className="px-3 py-1.5 rounded-xl text-sm font-bold text-yellow-600 dark:text-function bg-function/20 hover:bg-function/30"
                    >
                      {label}(...)
                    </button>
                  ))}
                </div>
              </div>

              {(isBinaryOp || isFuncOp) && (
                <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">
                    式の解除
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {isBinaryOp && "values" in currentValue && (
                      <>
                        <button
                          onClick={() => replaceValue(cloneProgram(currentValue.values[0]))}
                          className="px-3 py-1.5 rounded-xl text-sm font-bold text-danger bg-danger/10 hover:bg-danger/20"
                        >
                          演算({OPERATOR_LABELS[currentValue.operation]})を解除して左辺を残す
                        </button>
                        <button
                          onClick={() => replaceValue(cloneProgram(currentValue.values[1]))}
                          className="px-3 py-1.5 rounded-xl text-sm font-bold text-danger bg-danger/10 hover:bg-danger/20"
                        >
                          演算({OPERATOR_LABELS[currentValue.operation]})を解除して右辺を残す
                        </button>
                      </>
                    )}
                    {isFuncOp && "arg" in currentValue && (
                      <button
                        onClick={() => replaceValue(cloneProgram(currentValue.arg))}
                        className="px-3 py-1.5 rounded-xl text-sm font-bold text-danger bg-danger/10 hover:bg-danger/20"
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
