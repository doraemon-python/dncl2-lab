"use client";

import { easeOut, motion } from "framer-motion";
import ThemeToggle from "@/components/common/ThemeToggle";

const AppTitle = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, y: [40, -6, 0] }}
      transition={{ duration: 0.6 }}
    >
      <div className="flex items-center justify-between my-6">
        <div className="flex items-center">
          <h1 className="text-3xl font-bold mr-6">DNCL2 Lab</h1>
          <motion.div
            className="w-8 h-8 border border-gray-800 dark:border-gray-200 select-none"
            whileHover={{ scale: 1.4, rotate: 270, borderRadius: "100%" }}
            transition={{ duration: 0.6, ease: easeOut }}
            initial={{ scale: 1.4, rotate: 270, borderRadius: "100%" }}
            animate={{ scale: 1, rotate: 0, borderRadius: "0%", opacity: 1 }}
          >
            <motion.div
              className="w-full h-full border border-gray-800 dark:border-gray-200"
              initial={{ scale: 1.4, rotate: 180, borderRadius: "0%", opacity: 0.7 }}
              animate={{ scale: 1, rotate: 0, borderRadius: "100%", opacity: 1 }}
              whileHover={{ scale: 1.4, rotate: 180, borderRadius: "0%", opacity: 0.7 }}
              transition={{ duration: 0.8, ease: easeOut }}
            >
              <motion.div
                className="w-full h-full border border-gray-800 dark:border-gray-200"
                initial={{ scale: 1.4, rotate: 270, borderRadius: "100%", opacity: 0.4 }}
                animate={{ scale: 1, rotate: 0, borderRadius: "0%", opacity: 1 }}
                whileHover={{ scale: 1.4, rotate: 270, borderRadius: "100%", opacity: 0.4 }}
                transition={{ duration: 1.0, ease: easeOut }}
              >
                <motion.div
                  className="w-full h-full border border-gray-800 dark:border-gray-200"
                  initial={{ scale: 1.4, rotate: 180, borderRadius: "0%", opacity: 0.1 }}
                  animate={{ scale: 1, rotate: 0, borderRadius: "100%", opacity: 1 }}
                  whileHover={{ scale: 1.4, rotate: 180, borderRadius: "0%", opacity: 0.1 }}
                  transition={{ duration: 1.2, ease: easeOut }}
                />
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
        <ThemeToggle />
      </div>
      <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
        共通テスト「情報」受験生のためのプログラミング学習ツール
      </p>
    </motion.div>
  );
};

export default AppTitle;