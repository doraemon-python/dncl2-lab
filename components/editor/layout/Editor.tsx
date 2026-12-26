import { useMemo } from "react";
import { LineWrapper, LineGroup } from "@/components/editor/structure";
import { DNCL2Program } from "@/types/program";
import { Code, CodeLine } from "@/types/code";
import { ValueEditorTarget } from "./ValueEditorSheet";

type Props = {
  code: Code;
  program: DNCL2Program;
  setProgram: (program: DNCL2Program) => void;
  activeInsertSelector?: Array<string | number> | null;
  onSelectInsertTarget?: (selector: Array<string | number>) => void;
  onSelectValue?: (target: ValueEditorTarget) => void;
  readOnly?: boolean;
}

const buildLineNumberMap = (codeLines: CodeLine[]): Map<string, number> => {
  const map = new Map<string, number>();
  let counter = 1;
  const walk = (lines: CodeLine[]) => {
    for (const line of lines) {
      map.set(line.lineId, counter++);
      if (line.nest) {
        walk(line.nest.lines);
      }
    }
  };
  walk(codeLines);
  return map;
};

export const Editor = ({
  code,
  program,
  setProgram,
  activeInsertSelector,
  onSelectInsertTarget,
  onSelectValue,
  readOnly,
}: Props) => {
  const lineNumberMap = useMemo(() => buildLineNumberMap(code), [code]);
  const isTopSelected = Boolean(activeInsertSelector && activeInsertSelector.length === 0);

  return (
    <div className="flex flex-col gap-4 mb-4 drop-shadow">
      <LineWrapper>
        {code.length === 0 && !readOnly ? (
          <div className="p-6 text-center rounded-2xl bg-2 text-gray-500 dark:text-gray-400 border-2 border-dashed border-gray-300 dark:border-gray-700">
            まだコードがありません。下の「＋」ボタンからブロックを追加してプログラムを作りましょう！
          </div>
        ) : (
          <LineGroup
            codeLines={code}
            program={program}
            setProgram={setProgram}
            lineNumberMap={readOnly ? undefined : lineNumberMap}
            activeInsertSelector={activeInsertSelector}
            onSelectInsertTarget={onSelectInsertTarget}
            onSelectValue={onSelectValue}
            readOnly={readOnly}
          />
        )}
      </LineWrapper>
      {!readOnly && onSelectInsertTarget && (
        <button
          type="button"
          onClick={() => onSelectInsertTarget([])}
          title={isTopSelected ? "追加をキャンセル" : "末尾にコードを追加"}
          aria-label={isTopSelected ? "追加をキャンセル" : "末尾にコードを追加"}
          className={`
            flex items-center gap-1.5 mx-auto px-3 py-1.5 w-fit rounded-full duration-300 shadow ${
              isTopSelected ? "bg-danger text-white" : "bg-2 hover:bg-2-hover"
            }
          `}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className={`w-5 h-5 duration-300 ${isTopSelected ? "rotate-45" : ""}`}
          >
            <path
              fillRule="evenodd"
              d="M12 3.75a.75.75 0 01.75.75v6.75h6.75a.75.75 0 010 1.5h-6.75v6.75a.75.75 0 01-1.5 0v-6.75H4.5a.75.75 0 010-1.5h6.75V4.5a.75.75 0 01.75-.75z"
              clipRule="evenodd"
            />
          </svg>
          <span className="text-sm font-bold">
            {isTopSelected ? "追加をやめる" : "コードを追加"}
          </span>
        </button>
      )}
    </div>
  );
};

export default Editor;