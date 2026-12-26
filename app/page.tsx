"use client";

import AppTitle from "@/components/home/AppTitle";
import CreatedPrograms from "@/components/home/CreatedPrograms";
import Link from "next/link";
import { motion } from "framer-motion";

const Page = () => {
  return (
    <div className="z-10 p-4 min-h-[100svh] flex flex-col justify-between max-w-xl mx-auto">
      <AppTitle />
      <div className="mt-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [30, -5, 0] }}
          transition={{ duration: 0.6 }}
        >
          <Link
            href="/introduction"
            className="flex justify-center items-center gap-2 w-full mb-3 py-3 text-center font-bold bg-2 hover:bg-2-hover rounded-2xl shadow-md transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
              <g fill="none" fillRule="nonzero">
                <path fill="#007AFFFF" d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2Zm-.01 8H11a1 1 0 0 0-.117 1.993L11 12v4.99c0 .52.394.95.9 1.004l.11.006h.49a1 1 0 0 0 .596-1.803L13 16.134V11.01c0-.52-.394-.95-.9-1.004L11.99 10ZM12 7a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" />
              </g>
            </svg>
            DNCL2について
          </Link>
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [35, -5, 0] }}
          transition={{ duration: 0.7 }}
        >
          <Link
            href="/questions"
            className="flex gap-2 justify-center items-center w-full mb-3 py-3 text-center font-bold bg-2 hover:bg-2-hover rounded-2xl shadow-md transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
              <g fill="none" fillRule="nonzero">
                <path fill="#007AFFFF" d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2Zm0 14a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm0-9.5a3.625 3.625 0 0 0-3.625 3.625 1 1 0 1 0 2 0 1.625 1.625 0 1 1 2.23 1.51c-.676.27-1.605.962-1.605 2.115V14a1 1 0 1 0 2 0c0-.244.05-.366.261-.47l.087-.04A3.626 3.626 0 0 0 12 6.5Z" />
              </g>
            </svg>
            問題を解く
          </Link>
        </motion.div>
      </div>
      <CreatedPrograms />
      <div className="pb-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [40, -5, 0] }}
          transition={{ duration: 0.9 }}
        >
          <Link
            href="/editor?new=1"
            className="shadow-md py-3 px-4 text-white font-bold rounded-2xl text-center block mx-auto w-full bg-main hover:bg-main-hover transition-colors"
          >
            ＋ 新しいプログラムを作成
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default Page;