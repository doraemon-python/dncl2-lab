"use client"
import { useEffect, useState } from "react";
import ProgramData from "./ProgramData";
import { motion } from "framer-motion";
import { getSavedPrograms, SavedProgram } from "@/utils/storage";

const CreatedPrograms = () => {
  const [programs, setPrograms] = useState<SavedProgram[]>([]);

  useEffect(() => {
    setPrograms(getSavedPrograms());
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, y: [90, -10, 0] }}
      transition={{ duration: 1.3 }}>
      <p className="mb-2 ml-2">作成したプログラム</p>
      <div className="p-4 pb-2 bg-2 rounded-xl grid grid-cols-3 gap-4 duration-300">
        {programs.map((item) => (
          <ProgramData key={item.id} item={item} />
        ))}
      </div>
    </motion.div>
  );
}

export default CreatedPrograms;