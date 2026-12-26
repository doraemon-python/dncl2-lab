"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DNCL2Program } from "@/types/program";
import ProgramConverter from "@/functions/programConverter";
import defaultProgram from "@/const/program";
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
import EditorPageWrapper from "./EditorPageWrapper";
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
  const [title, setTitle] = useState<string>("プログラム1");
  const [program, setProgram] = useState<DNCL2Program>(defaultProgram);
  const [solvedInitially, setSolvedInitially] = useState(false);

  const [activeInsertSelector, setActiveInsertSelector] = useState<Array<string | number> | null>(null);
  const [valueTarget, setValueTarget] = useState<ValueEditorTarget | null>(null);

  useEffect(() => {
    setActiveInsertSelector(null);
    setValueTarget(null);

    if (question) {
      setProgramId(`question_${question.id}`);
      setTitle(question.title);
      setProgram(cloneProgram(question.starterProgram));
      setSolvedInitially(getSolvedQuestionIds().includes(question.id));
      return;
    }

    if (queryId) {
      const saved = getSavedProgramById(queryId);
      if (saved) {
        setProgramId(saved.id);
        setTitle(saved.title);
        setProgram(cloneProgram(saved.program));
        return;
      }
    }

    if (queryNew === "1") {
      setProgramId(createProgramId());
      setTitle(queryTitle || "新しいプログラム");
      setProgram(createStarterProgram());
      return;
    }

    setProgramId(createProgramId());
    setTitle(queryTitle || "プログラム1");
    setProgram(cloneProgram(defaultProgram));
  }, [queryId, queryQuestion, queryNew, queryTitle, question]);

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
  };

  const code = useMemo(() => new ProgramConverter().convert(program), [program]);

  return (
    <EditorPageWrapper layoutId={title || "プログラム1"}>
      <EditorHeader
        title={title}
        onTitleChange={setTitle}
        backHref={question ? "/questions" : "/"}
        readOnlyTitle={Boolean(question)}
      />
      <main className="p-4 pb-20">
        {question && (
          <QuestionPanel
            question={question}
            program={program}
            setProgram={setProgram}
            initiallySolved={solvedInitially}
          />
        )}
        <Editor
          code={code}
          program={program}
          setProgram={setProgram}
          activeInsertSelector={activeInsertSelector}
          onSelectInsertTarget={handleSelectInsertTarget}
          onSelectValue={setValueTarget}
        />
        <div className="mb-4 h-[2px] bg-gray-300 rounded" />
        <EditorActionBar
          program={program}
          onSave={handleSave}
          hideSave={Boolean(question)}
        />
        <EditorAddCode
          isSelected={activeInsertSelector !== null}
          setIsSelected={(val) => setActiveInsertSelector(val ? [] : null)}
          onAddLine={handleAddLine}
        />
        <ValueEditorSheet
          target={valueTarget}
          onClose={() => setValueTarget(null)}
          program={program}
          setProgram={setProgram}
        />
      </main>
    </EditorPageWrapper>
  );
};

export default EditorMain;