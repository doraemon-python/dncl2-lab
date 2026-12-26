"use client";

import { useState } from "react";
import { QuestionItem } from "@/const/questions";
import { DNCL2Program } from "@/types/program";
import { gradeQuestion, GradeResult } from "@/functions/questionGrader";
import { cloneProgram } from "@/functions/programMutator";
import { markQuestionSolved } from "@/utils/storage";

type Props = {
  question: QuestionItem;
  program: DNCL2Program;
  setProgram: (program: DNCL2Program) => void;
  initiallySolved: boolean;
};

const QuestionPanel = ({ question, program, setProgram, initiallySolved }: Props) => {
  const [showHint, setShowHint] = useState(false);
  const [grade, setGrade] = useState<GradeResult | null>(null);
  const [solved, setSolved] = useState(initiallySolved);

  const handleGrade = () => {
    const res = gradeQuestion(program, question);
    setGrade(res);
    if (res.allPassed) {
      markQuestionSolved(question.id);
      setSolved(true);
    }
  };

  const handleReset = () => {
    setProgram(cloneProgram(question.starterProgram));
    setGrade(null);
  };

  const handleLoadSolution = () => {
    setProgram(cloneProgram(question.solutionProgram));
    setGrade(null);
  };

  const difficultyColor =
    question.difficulty === "初級"
      ? "bg-green-500/15 text-green-600 dark:text-green-400"
      : question.difficulty === "中級"
      ? "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400"
      : "bg-pink-500/15 text-pink-600 dark:text-pink-400";

  return (
    <section className="mb-5 p-4 bg-2 rounded-2xl shadow-md space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${difficultyColor}`}>
            {question.difficulty}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">{question.theme}</span>
        </div>
        {solved && (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-500 text-white">
            ✓ クリア済み
          </span>
        )}
      </div>

      <p className="text-sm leading-relaxed">{question.description}</p>

      <div className="p-3 rounded-xl bg-3/70 text-xs space-y-1">
        <p className="font-bold text-gray-600 dark:text-gray-300">期待される出力の例</p>
        <div className="font-mono space-y-0.5">
          {question.expectedExample.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={handleGrade}
          className="px-4 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-sm shadow transition-colors"
        >
          解答をチェック（採点）
        </button>
        <button
          type="button"
          onClick={() => setShowHint((v) => !v)}
          className="px-3 py-2 rounded-xl bg-3 hover:opacity-80 text-sm font-bold transition-opacity"
        >
          {showHint ? "ヒントを隠す" : "ヒントを見る"}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="px-3 py-2 rounded-xl bg-3 hover:opacity-80 text-sm font-bold transition-opacity"
        >
          初期コードに戻す
        </button>
        <button
          type="button"
          onClick={handleLoadSolution}
          className="px-3 py-2 rounded-xl bg-variable/15 text-variable hover:bg-variable/25 text-sm font-bold transition-colors"
        >
          解答例を読み込む
        </button>
      </div>

      {showHint && (
        <div className="p-3 rounded-xl bg-yellow-400/15 border border-yellow-400/40 text-sm">
          <span className="font-bold mr-1">ヒント:</span>
          {question.hint}
        </div>
      )}

      {grade && (
        <div
          className={`p-4 rounded-2xl border space-y-2 ${
            grade.allPassed
              ? "bg-green-500/10 border-green-500/40"
              : "bg-danger/10 border-danger/40"
          }`}
        >
          <p className={`font-bold text-base ${grade.allPassed ? "text-green-600 dark:text-green-400" : "text-danger"}`}>
            {grade.allPassed
              ? "🎉 全テストケース正解です！おめでとうございます！"
              : "惜しい！一部のテストケースで結果が一致しませんでした。"}
          </p>
          <div className="space-y-1.5">
            {grade.cases.map((c, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-xl bg-2/90 text-xs flex flex-col gap-1"
              >
                <div className="flex items-center justify-between font-bold">
                  <span>{c.label}</span>
                  <span className={c.passed ? "text-green-600 dark:text-green-400" : "text-danger"}>
                    {c.passed ? "✓ 正解" : "✗ 不正解"}
                  </span>
                </div>
                {!c.passed && (
                  <div className="font-mono text-gray-600 dark:text-gray-300 space-y-0.5">
                    <p>期待: {c.expected.join(" / ")}</p>
                    <p>結果: {c.error ? `エラー: ${c.error}` : c.actual.length ? c.actual.join(" / ") : "（出力なし）"}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default QuestionPanel;
