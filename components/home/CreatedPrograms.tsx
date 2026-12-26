"use client";

import { useEffect, useState } from "react";
import ProgramData from "./ProgramData";
import { motion } from "framer-motion";
import { deleteSavedProgram, getSavedPrograms, SavedProgram } from "@/utils/storage";

const CreatedPrograms = () => {
  const [programs, setPrograms] = useState<SavedProgram[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setPrograms(getSavedPrograms());
    setLoaded(true);
  }, []);

  const handleDelete = (id: string) => {
    const target = programs.find((p) => p.id === id);
    if (!target) return;
    if (window.confirm(`「${target.title}」を削除しますか？`)) {
      setPrograms(deleteSavedProgram(id));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, y: [40, -6, 0] }}
      transition={{ duration: 0.8 }}
      className="my-4"
    >
      <div className="flex items-center justify-between mb-2 px-2">
        <p className="font-bold">作成したプログラム</p>
        {loaded && (
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {programs.length}件
          </span>
        )}
      </div>
      <div className="p-4 bg-2 rounded-2xl shadow-md">
        {!loaded ? (
          <p className="text-sm text-center text-gray-400 py-8">読み込み中...</p>
        ) : programs.length === 0 ? (
          <p className="text-sm text-center text-gray-500 dark:text-gray-400 py-8">
            保存されたプログラムはまだありません。下の「プログラムを作成」から作ってみましょう！
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {programs.map((item) => (
              <ProgramData key={item.id} item={item} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default CreatedPrograms;