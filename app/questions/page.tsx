"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ClassifyQuestions from "@/components/questions/ClassifyQuestions";
import useSerchItem from "@/components/questions/useSerchItem";
import { motion } from "framer-motion";
import { QUESTIONS } from "@/const/questions";
import { getSolvedQuestionIds } from "@/utils/storage";
import ThemeToggle from "@/components/common/ThemeToggle";

const Page = () => {
  const { serchInput, InputChange, expectedItems } = useSerchItem();
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  useEffect(() => {
    setSolvedIds(getSolvedQuestionIds());
  }, []);

  const progressPercent = Math.round((solvedIds.length / QUESTIONS.length) * 100);

  return (
    <div className="px-4 py-6 max-w-xl mx-auto min-h-screen">
      <div className="flex items-center justify-between mb-4">
        <Link href="/" className="flex gap-1.5 items-center text-sm font-bold hover:text-main transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          <span>ホームへ戻る</span>
        </Link>
        <ThemeToggle />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <h1 className="my-6 text-3xl font-bold text-center">問題一覧</h1>

        <div className="mb-6 p-4 bg-2 rounded-2xl shadow-md">
          <div className="flex items-center justify-between text-sm font-bold mb-2">
            <span>クリア進捗</span>
            <span className="text-main">
              {solvedIds.length} / {QUESTIONS.length} 問 ({progressPercent}%)
            </span>
          </div>
          <div className="w-full h-2.5 bg-3 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500 transition-all duration-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <label className="p-2 flex items-center rounded-full bg-2 shadow-md">
          <input
            value={serchInput}
            onChange={InputChange}
            type="text"
            className="flex-grow bg-transparent outline-none px-3"
            placeholder="問題を検索（例: 素数、ループ）"
          />
          <div className="w-8 h-8 p-2 bg-main text-white rounded-full flex items-center justify-center shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          </div>
        </label>

        {serchInput.trim() !== "" && (
          <div className="mt-4">
            <p className="text-sm font-bold px-2 mb-1">
              検索結果 ({expectedItems.length}件)
            </p>
            {expectedItems.length > 0 ? (
              <div className="flex flex-col bg-2 rounded-2xl shadow-md overflow-hidden">
                {expectedItems.map((item) => (
                  <Link
                    key={item.id}
                    className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 last:border-none hover:bg-2-hover transition-colors flex items-center justify-between gap-2"
                    href={item.href}
                  >
                    <div>
                      <p className="font-bold">{item.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{item.summary}</p>
                    </div>
                    {solvedIds.includes(item.id) && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-green-500 text-white shrink-0">
                        ✓ クリア
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-center text-gray-500 bg-2 rounded-2xl p-4 shadow-md">
                一致する問題が見つかりませんでした。
              </p>
            )}
          </div>
        )}

        <ClassifyQuestions theme="プログラムの構文" solvedIds={solvedIds} />
        <ClassifyQuestions theme="複雑なプログラム" solvedIds={solvedIds} />

        <Link href="/" className="flex gap-2 justify-center items-center my-8 hover:text-main transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          <p className="text-lg">戻る</p>
        </Link>
      </motion.div>
    </div>
  );
};

export default Page;