"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DNCL2Program } from "@/types/program";
import ProgramConverter from "@/functions/programConverter";
import defaultPrimeProgram from "@/const/program";
import {
  appendLineAt,
  cloneProgram,
  collectVariables,
  createNewLine,
  NewLineKind,
} from "@/functions/programMutator";
import {
  createProgramId,
  createStarterProgram,
  getSavedProgramById,
  getSolvedQuestionIds,
  saveProgram,
} from "@/utils/storage";
import { getQuestionById } from "@/const/questions";
import EditorHeader from "./EditorHeader";
import Editor from "./Editor";
import EditorActionBar from "./EditorActionBar";
import EditorAddCode from "./EditorAddCode";
import ValueEditorSheet, { ValueEditorTarget } from "./ValueEditorSheet";
import QuestionPanel from "./QuestionPanel";

const isSameSelector = (
  a: Array<string | number> | null,
  b: Array<string | number>
) => {
  if (!a || a.length !== b.length) return false;
  return a.every((v, i) => v === b[i]);
};

export const EditorMain = () => {
  const searchParams = useSearchParams();
  const queryId = searchParams.get("id");
  const queryQuestion = searchParams.get("question");
  const queryNew = searchParams.get("new");
  const queryTitle = searchParams.get("title");

  const question = useMemo(
    () => (queryQuestion ? getQuestionById(queryQuestion) : undefined),
    [queryQuestion]
  );

  const [programId, setProgramId] = useState<string>("");
  const [title, setTitle] = useState<string>("新しいプログラム");
  const [program, setProgramState] = useState<DNCL2Program>([]);
  const [history, setHistory] = useState<DNCL2Program[]>([]);
  const [initialized, setInitialized] = useState(false);
  const [solvedInitially, setSolvedInitially] = useState(false);

  const [activeInsertSelector, setActiveInsertSelector] = useState<Array<string | number> | null>(null);
  const [valueTarget, setValueTarget] = useState<ValueEditorTarget | null>(null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved">("idle");
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setHistory([]);
    setActiveInsertSelector(null);
    setValueTarget(null);

    if (question) {
      setProgramId(`question_${question.id}`);
      setTitle(question.title);
      setProgramState(cloneProgram(question.starterProgram));
      setSolvedInitially(getSolvedQuestionIds().includes(question.id));
      setInitialized(true);
      return;
    }

    if (queryId) {
      const saved = getSavedProgramById(queryId);
      if (saved) {
        setProgramId(saved.id);
        setTitle(saved.title);
        setProgramState(cloneProgram(saved.program));
        setInitialized(true);
        return;
      }
    }

    if (queryNew === "1") {
      setProgramId(createProgramId());
      setTitle(queryTitle || "新しいプログラム");
      setProgramState(createStarterProgram());
      setInitialized(true);
      return;
    }

    setProgramId(createProgramId());
    setTitle(queryTitle || "新しいプログラム");
    setProgramState(cloneProgram(defaultPrimeProgram));
    setInitialized(true);
  }, [queryId, queryQuestion, queryNew, queryTitle, question]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const setProgram = (next: DNCL2Program) => {
    setHistory((prev) => [...prev.slice(-29), cloneProgram(program)]);
    setProgramState(next);
    setSaveStatus("idle");
  };

  const handleUndo = () => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setProgramState(previous);
      return prev.slice(0, -1);
    });
  };

  const handleSelectInsertTarget = (selector: Array<string | number>) => {
    setActiveInsertSelector((current) =>
      isSameSelector(current, selector) ? null : selector
    );
  };

  const handleAddLine = (kind: NewLineKind) => {
    const target = activeInsertSelector ?? [];
    const existingVars = collectVariables(program);
    const newLine = createNewLine(kind, existingVars);
    setProgram(appendLineAt(program, target, newLine));
  };

  const handleSave = () => {
    const finalTitle = title.trim() || "無題のプログラム";
    const idToUse = programId || createProgramId();
    setProgramId(idToUse);
    setTitle(finalTitle);
    saveProgram({
      id: idToUse,
      title: finalTitle,
      program,
    });
    setSaveStatus("saved");
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => setSaveStatus("idle"), 2000);
  };

  const code = useMemo(() => new ProgramConverter().convert(program), [program]);

  if (!initialized) {
    return (
      <div className="min-h-screen bg-1 flex items-center justify-center">
        <p className="text-sm text-gray-500">エディタを読み込み中...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-1 flex flex-col">
      <EditorHeader
        title={title}
        onTitleChange={setTitle}
        backHref={question ? "/questions" : "/"}
        backLabel={question ? "問題一覧" : "ホーム"}
        readOnlyTitle={Boolean(question)}
      />
      <main className="p-4 pb-32 max-w-4xl w-full mx-auto flex-grow">
        {question && (
          <QuestionPanel
            question={question}
            program={program}
            setProgram={setProgram}
            initiallySolved={solvedInitially}
          />
        )}

        <div className="mb-3 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 px-1">
          <span>ヒント: 値の横の鉛筆ボタンで型変更や計算式への変換ができます</span>
        </div>

        <Editor
          code={code}
          program={program}
          setProgram={setProgram}
          activeInsertSelector={activeInsertSelector}
          onSelectInsertTarget={handleSelectInsertTarget}
          onSelectValue={setValueTarget}
        />

        <div className="mb-4 h-[2px] bg-gray-300 dark:bg-gray-700 rounded" />

        <EditorActionBar
          program={program}
          onSave={handleSave}
          saveStatus={saveStatus}
          canUndo={history.length > 0}
          onUndo={handleUndo}
          hideSave={Boolean(question)}
        />

        <EditorAddCode
          isSelected={activeInsertSelector !== null}
          isNestedTarget={Boolean(activeInsertSelector && activeInsertSelector.length > 0)}
          onClose={() => setActiveInsertSelector(null)}
          onAddLine={handleAddLine}
        />

        <ValueEditorSheet
          target={valueTarget}
          onClose={() => setValueTarget(null)}
          program={program}
          setProgram={setProgram}
        />
      </main>
    </div>
  );
};

export default EditorMain;