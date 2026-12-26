import { QUESTIONS } from "@/const/questions";

const QUESTION_ICONS: Record<string, React.ReactNode> = {
  "branch-basics": (
    <div className="flex shrink-0 items-center">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-6 scale-x-75">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 19.5l-15-15m0 0v11.25m0-11.25h11.25" />
      </svg>
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-6 scale-x-75">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
      </svg>
    </div>
  ),
  "loop-basics": (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 scale-75 shrink-0">
      <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
    </svg>
  ),
  "function-basics": <div className="italic px-1.5 font-serif shrink-0">f(x)</div>,
  "square-root": <div className="italic px-2 font-serif shrink-0">√</div>,
  "prime-check": <div className="italic px-2 font-serif shrink-0">p</div>,
  fibonacci: (
    <div className="italic px-1.5 font-serif shrink-0">
      F<sub>n</sub>
    </div>
  ),
};

const themes = ["プログラムの構文", "複雑なプログラム"] as const;

const QuestionsData = themes.map((theme) => ({
  theme,
  questions: QUESTIONS.filter((q) => q.theme === theme).map((q) => ({
    id: q.id,
    title: q.title,
    summary: q.summary,
    difficulty: q.difficulty,
    href: `/editor?question=${q.id}`,
    children: QUESTION_ICONS[q.id],
  })),
}));

export default QuestionsData;