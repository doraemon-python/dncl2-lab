"use client"

import { motion } from "framer-motion";
import { NewLineKind } from "@/functions/programMutator";

type Props = {
  isSelected: boolean;
  setIsSelected: (isSelected: boolean) => void;
  onAddLine: (kind: NewLineKind) => void;
}

const EditorAddCode = ({ isSelected, setIsSelected, onAddLine }: Props) => {
  return (
    <>
      <motion.div
        className="fixed bottom-20 right-4 z-30"
        initial={{ x: "200%" }}
        animate={{ x: isSelected ? 0 : "200%" }}
      >
        <button className="bg-string/80 py-2 px-4 rounded-xl text-white mx-auto" onClick={() => setIsSelected(false)}>追加をやめる</button>
      </motion.div>
      <motion.div
        className="w-full fixed bottom-0 left-0 z-30 p-4 flex gap-4 overflow-x-auto whitespace-nowrap drop-shadow-xl"
        initial={{ y: "100%" }}
        animate={{ y: isSelected ? 0 : "100%" }}
      >
        <button onClick={() => onAddLine("assign-variable")} className="px-4 py-2 rounded-xl backdrop-blur-3xl bg-variable/80 text-white">変数の追加</button>
        <button onClick={() => onAddLine("reassign-variable")} className="px-4 py-2 rounded-xl backdrop-blur-3xl bg-number/80 text-white">演算</button>
        <button onClick={() => onAddLine("multi-assign")} className="px-4 py-2 rounded-xl backdrop-blur-3xl bg-variable/80 text-white">複数代入</button>
        <button onClick={() => onAddLine("assign-array")} className="px-4 py-2 rounded-xl backdrop-blur-3xl bg-variable/80 text-white">配列の追加</button>
        <button onClick={() => onAddLine("assign-array-element")} className="px-4 py-2 rounded-xl backdrop-blur-3xl bg-variable/80 text-white">配列要素へ代入</button>
        <button onClick={() => onAddLine("fill-array")} className="px-4 py-2 rounded-xl backdrop-blur-3xl bg-variable/80 text-white">配列を一括初期化</button>
        <button onClick={() => onAddLine("input")} className="px-4 py-2 rounded-xl backdrop-blur-3xl bg-reserved/80 text-white">外部からの入力</button>
        <button onClick={() => onAddLine("branch")} className="px-4 py-2 rounded-xl backdrop-blur-3xl bg-reserved/80 text-white">もし~ならば:</button>
        <button onClick={() => onAddLine("while")} className="px-4 py-2 rounded-xl backdrop-blur-3xl bg-reserved/80 text-white">条件繰り返し</button>
        <button onClick={() => onAddLine("for")} className="px-4 py-2 rounded-xl backdrop-blur-3xl bg-reserved/80 text-white">順次繰り返し</button>
        <button onClick={() => onAddLine("show")} className="px-4 py-2 rounded-xl backdrop-blur-3xl bg-yellow-400/80 text-white">表示する</button>
        <button onClick={() => onAddLine("comment")} className="px-4 py-2 rounded-xl backdrop-blur-3xl bg-green-600/80 text-white"># コメント</button>
      </motion.div>
    </>
  )
}

export default EditorAddCode;