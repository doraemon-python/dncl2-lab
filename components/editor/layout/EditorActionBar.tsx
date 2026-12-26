"use client";

import { useState } from "react";
import { DNCL2Program, ProgramResult } from "@/types/program";
import ProgramRunner, { RawValue } from "@/functions/programRanner";
import { AnimatePresence, motion } from "framer-motion";

type Props = {
  program: DNCL2Program;
  onSave?: () => void;
  saveStatus?: "idle" | "saved";
  canUndo?: boolean;
  onUndo?: () => void;
  hideSave?: boolean;
};

const EditorActionBar = ({ program, onSave, saveStatus, canUndo, onUndo, hideSave }: Props) => {
  const [result, setResult] = useState<ProgramResult>([]);
  const [finalVars, setFinalVars] = useState<Array<{ name: string; value: RawValue }>>([]);
  const [modalOpen, setModalOpen] = useState(false);

  const runCode = () => {
    const runner = new ProgramRunner();
    const error: ProgramResult = [];
    try {
      runner.run(program);
    } catch (e: any) {
      error.push({
        index: Math.max(0, runner.runningIndex),
        text: e?.message || "実行中にエラーが発生しました。",
        type: "error",
      });
    } finally {
      setResult([...runner.result, ...error]);
      setFinalVars(Object.values(runner.variables));
      setModalOpen(true);
    }
  };

  const close = () => {
    setModalOpen(false);
  };

  const hasError = result.some((r) => r.type === "error");

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={runCode}
        className="px-4 py-2 flex items-center gap-2 bg-main hover:bg-main-hover text-white font-bold rounded-xl shadow transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
          <path
            fillRule="evenodd"
            d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm14.024-.983a1.125 1.125 0 010 1.966l-5.603 3.113A1.125 1.125 0 019 15.113V8.887c0-.857.921-1.4 1.671-.983l5.603 3.113z"
            clipRule="evenodd"
          />
        </svg>
        <span>実行</span>
      </button>

      {!hideSave && onSave && (
        <button
          type="button"
          onClick={onSave}
          className={`px-4 py-2 flex items-center gap-2 rounded-xl shadow font-bold transition-colors ${
            saveStatus === "saved"
              ? "bg-green-500 text-white"
              : "bg-2 hover:bg-2-hover"
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
            <path
              fillRule="evenodd"
              d="M6.32 2.577a49.255 49.255 0 0111.36 0c1.497.174 2.57 1.46 2.57 2.93V21a.75.75 0 01-1.085.67L12 18.089l-7.165 3.583A.75.75 0 013.75 21V5.507c0-1.47 1.073-2.756 2.57-2.93z"
              clipRule="evenodd"
            />
          </svg>
          <span>{saveStatus === "saved" ? "保存しました！" : "保存"}</span>
        </button>
      )}

      {onUndo && (
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className="px-3 py-2 flex items-center gap-1.5 rounded-xl bg-2 hover:bg-2-hover disabled:opacity-40 disabled:cursor-not-allowed shadow text-sm font-bold transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
          </svg>
          <span>元に戻す</span>
        </button>
      )}

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-12 bg-black/30 backdrop-blur-[1px] overflow-y-auto"
            onClick={close}
          >
            <motion.div
              initial={{ y: "-30%", scale: 0.9, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: "-30%", opacity: 0 }}
              transition={{ duration: 0.35, type: "spring", bounce: 0.25 }}
              className="w-full max-w-xl p-5 flex flex-col gap-4 bg-2 rounded-3xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-2 border-b border-gray-200 dark:border-gray-700">
                <h1 className="text-xl font-bold">
                  実行結果{" "}
                  <span className={`text-sm font-normal ml-2 ${hasError ? "text-danger" : "text-green-600 dark:text-green-400"}`}>
                    {hasError ? "（エラーあり）" : "（正常終了）"}
                  </span>
                </h1>
                <button
                  type="button"
                  onClick={close}
                  className="px-3 py-1 bg-3 hover:opacity-80 rounded-lg text-sm font-bold"
                >
                  閉じる
                </button>
              </div>

              <div className="space-y-3 max-h-[50vh] overflow-y-auto">
                {result.length === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4 bg-3/50 rounded-xl">
                    エラーなく終了しました（表示する出力はありませんでした）
                  </p>
                ) : (
                  result.map((r, i) => (
                    <div key={i} className={r.type === "error" ? "text-danger" : ""}>
                      <p className="text-xs font-bold mb-1 opacity-75">
                        {`${r.index + 1}行目での${r.type === "error" ? "エラー" : "出力"}`}
                      </p>
                      <p className={`${r.type === "error" ? "bg-danger/10" : "bg-3"} px-3 py-2 rounded-xl font-mono break-all`}>
                        {r.text}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {finalVars.length > 0 && (
                <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">
                    実行終了時の変数の値
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {finalVars.map((v, i) => (
                      <div
                        key={i}
                        className="px-3 py-1 rounded-xl bg-variable/10 text-sm flex items-center gap-1.5"
                      >
                        <span className="font-bold text-variable">{v.name}</span>
                        <span className="text-gray-400">=</span>
                        <span className="font-mono">
                          {typeof v.value === "string"
                            ? `"${v.value}"`
                            : typeof v.value === "boolean"
                            ? v.value ? "True" : "False"
                            : String(v.value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={close}
                className="w-fit mx-auto px-5 py-2 bg-main hover:bg-main-hover text-white font-bold rounded-xl"
              >
                閉じる
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EditorActionBar;