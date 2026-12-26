"use client";

import Link from "next/link";
import ThemeToggle from "@/components/common/ThemeToggle";

type Props = {
  title: string;
  onTitleChange?: (title: string) => void;
  backHref?: string;
  backLabel?: string;
  readOnlyTitle?: boolean;
};

const EditorHeader = ({
  title,
  onTitleChange,
  backHref = "/",
  backLabel = "ホームへ戻る",
  readOnlyTitle = false,
}: Props) => {
  return (
    <header className="sticky top-0 z-20 px-4 py-2.5 bg-2/95 backdrop-blur border-b border-gray-200 dark:border-gray-700 flex items-center gap-3">
      <Link
        href={backHref}
        aria-label={backLabel}
        title={backLabel}
        className="p-1.5 rounded-xl hover:bg-3 transition-colors flex items-center gap-1 text-sm font-bold shrink-0"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
        <span className="hidden sm:inline">{backLabel}</span>
      </Link>
      {readOnlyTitle ? (
        <h1 className="font-bold text-center flex-grow truncate text-lg">{title}</h1>
      ) : (
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange?.(e.target.value)}
          placeholder="プログラム名を入力"
          aria-label="プログラム名"
          className="font-bold text-center flex-grow bg-transparent rounded-lg px-2 py-1 focus:bg-3/70 transition-colors"
        />
      )}
      <div className="shrink-0">
        <ThemeToggle />
      </div>
    </header>
  );
};

export default EditorHeader;