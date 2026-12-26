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

  return (
    <div className="mb-4 p-4 bg-2 rounded-2xl shadow space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="font-bold">{question.title}</p>
        {solved && (
          <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-number/15 text-number">
            クリア済み
          </span>
        )}
      </div>

      <p className="text-sm">{question.description}</p>

      <div className="p-2 rounded-xl bg-3 text-xs space-y-0.5">
        <p className="font-bold">出力例</p>
        {question.expectedExample.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleGrade}
          className="px-3 py-1.5 rounded-xl bg-main hover:bg-main-hover text-white text-sm"
        >
          解答をチェック
        </button>
        <button
          type="button"
          onClick={() => setShowHint((v) => !v)}
          className="px-3 py-1.5 rounded-xl bg-3 text-sm"
        >
          {showHint ? "ヒントを隠す" : "ヒント"}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="px-3 py-1.5 rounded-xl bg-3 text-sm"
        >
          初期コードに戻す
        </button>
        <button
          type="button"
          onClick={handleLoadSolution}
          className="px-3 py-1.5 rounded-xl bg-variable/10 text-variable text-sm"
        >
          解答例を見る
        </button>
      </div>

      {showHint && (
        <p className="p-2 rounded-xl bg-function/15 text-sm">
          ヒント: {question.hint}
        </p>
      )}

      {grade && (
        <div className={`p-3 rounded-xl space-y-2 ${grade.allPassed ? "bg-number/10" : "bg-danger/10"}`}>
          <p className={`font-bold text-sm ${grade.allPassed ? "text-number" : "text-danger"}`}>
            {grade.allPassed ? "全テストケース正解です！" : "一部のテストケースで結果が一致しませんでした。"}
          </p>
          {grade.cases.map((c, idx) => (
            <div key={idx} className="p-2 rounded-lg bg-2 text-xs">
              <div className="flex justify-between font-bold">
                <span>{c.label}</span>
                <span className={c.passed ? "text-number" : "text-danger"}>
                  {c.passed ? "正解" : "不正解"}
                </span>
              </div>
              {!c.passed && (
                <div className="mt-1">
                  <p>期待: {c.expected.join(" / ")}</p>
                  <p>結果: {c.error ? `エラー: ${c.error}` : c.actual.length ? c.actual.join(" / ") : "（出力なし）"}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default QuestionPanel;
