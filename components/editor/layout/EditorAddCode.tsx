"use client";

import { motion } from "framer-motion";
import { NewLineKind } from "@/functions/programMutator";

type Props = {
  isSelected: boolean;
  isNestedTarget: boolean;
  onClose: () => void;
  onAddLine: (kind: NewLineKind) => void;
};

const BLOCK_BUTTONS: Array<{ kind: NewLineKind; label: string; className: string }> = [
  { kind: "assign-variable", label: "変数の定義", className: "bg-variable/90 hover:bg-variable text-white" },
  { kind: "reassign-variable", label: "変数へ代入", className: "bg-blue-600/90 hover:bg-blue-600 text-white" },
  { kind: "show", label: "表示する", className: "bg-yellow-500/90 hover:bg-yellow-500 text-white" },
  { kind: "branch", label: "もし〜なら", className: "bg-reserved/90 hover:bg-reserved text-white" },
  { kind: "while", label: "条件繰り返し", className: "bg-purple-600/90 hover:bg-purple-600 text-white" },
  { kind: "for", label: "順次繰り返し", className: "bg-purple-700/90 hover:bg-purple-700 text-white" },
  { kind: "break", label: "処理から抜け出す", className: "bg-pink-600/90 hover:bg-pink-600 text-white" },
];

const EditorAddCode = ({ isSelected, isNestedTarget, onClose, onAddLine }: Props) => {
  return (
    <>
      <motion.div
        className="fixed bottom-20 right-4 z-30 flex items-center gap-2"
        initial={{ x: "200%" }}
        animate={{ x: isSelected ? 0 : "200%" }}
      >
        <span className="px-3 py-1.5 rounded-xl bg-2/95 shadow text-xs font-bold">
          {isNestedTarget ? "ブロック内に追加中" : "末尾に追加中"}
        </span>
        <button
          type="button"
          className="bg-string/90 hover:bg-string py-2 px-4 rounded-xl text-white font-bold shadow"
          onClick={onClose}
        >
          追加をやめる
        </button>
      </motion.div>
      <motion.div
        className="w-full fixed bottom-0 left-0 z-30 p-4 flex gap-3 overflow-x-auto whitespace-nowrap bg-1/90 dark:bg-depth-1-dark/90 backdrop-blur-md border-t border-gray-200 dark:border-gray-700 drop-shadow-xl"
        initial={{ y: "100%" }}
        animate={{ y: isSelected ? 0 : "100%" }}
      >
        <div className="flex gap-3 mx-auto">
          {BLOCK_BUTTONS.map((btn) => (
            <button
              key={btn.kind}
              type="button"
              onClick={() => onAddLine(btn.kind)}
              className={`px-4 py-2 rounded-xl font-bold shadow-sm transition-transform active:scale-95 ${btn.className}`}
            >
              ＋ {btn.label}
            </button>
          ))}
        </div>
      </motion.div>
    </>
  );
};

export default EditorAddCode;