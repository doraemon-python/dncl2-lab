import Link from "next/link";
import { motion } from "framer-motion";

type Props = {
  href: string;
  title: string;
  summary?: string;
  difficulty?: "初級" | "中級" | "上級";
  solved?: boolean;
  children: React.ReactNode;
};

const PreparedQuestion = ({ href, title, summary, difficulty, solved, children }: Props) => {
  const diffClass =
    difficulty === "初級"
      ? "bg-green-500/15 text-green-700 dark:text-green-400"
      : difficulty === "中級"
      ? "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400"
      : "bg-pink-500/15 text-pink-700 dark:text-pink-400";

  return (
    <motion.div
      className="bg-3 rounded-xl hover:bg-gray-300/80 dark:hover:bg-gray-600/80 hover:scale-[1.01] duration-200 ease-out"
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.15 }}
    >
      <Link href={href} className="flex items-center gap-3 p-3 w-full">
        <div className="w-8 flex items-center justify-center text-main">{children}</div>
        <div className="flex-grow min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold">{title}</span>
            {difficulty && (
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${diffClass}`}>
                {difficulty}
              </span>
            )}
            {solved && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-green-500 text-white">
                ✓ クリア
              </span>
            )}
          </div>
          {summary && (
            <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5 truncate">{summary}</p>
          )}
        </div>
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-gray-400 shrink-0">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
      </Link>
    </motion.div>
  );
};

export default PreparedQuestion;