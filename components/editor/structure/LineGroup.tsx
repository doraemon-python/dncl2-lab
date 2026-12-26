import { CodeLine } from "@/types/code";
import { ProgramLine } from "@/types/program";
import { Line, Nested } from "@/components/editor/structure";
import LineWrapper from "./LineWrapper";
import { addElifToBranch, addElseToBranch } from "@/functions/programMutator";
import { ValueEditorTarget } from "@/components/editor/layout/ValueEditorSheet";

type Props = {
  codeLines: CodeLine[];
  program: ProgramLine[];
  setProgram: (program: ProgramLine[]) => void;
  lineNumberMap?: Map<string, number>;
  activeInsertSelector?: Array<string | number> | null;
  onSelectInsertTarget?: (selector: Array<string | number>) => void;
  onSelectValue?: (target: ValueEditorTarget) => void;
  readOnly?: boolean;
};

const isSameSelector = (
  a: Array<string | number> | null | undefined,
  b: Array<string | number>
) => {
  if (!a || a.length !== b.length) return false;
  return a.every((v, i) => v === b[i]);
};

export const LineGroup = ({
  codeLines,
  program,
  setProgram,
  lineNumberMap,
  activeInsertSelector,
  onSelectInsertTarget,
  onSelectValue,
  readOnly,
}: Props) => {
  return (
    <>
      {codeLines.map((codeLine) => {
        const isNestTargetActive =
          codeLine.nest && isSameSelector(activeInsertSelector, codeLine.nest.linesSelector);

        return (
          <LineWrapper key={codeLine.lineId}>
            <Line
              codeLine={codeLine}
              lineNumber={lineNumberMap?.get(codeLine.lineId)}
              program={program}
              setProgram={setProgram}
              onSelectValue={onSelectValue}
              readOnly={readOnly}
            />
            {codeLine.nest && (
              <Nested>
                <LineGroup
                  codeLines={codeLine.nest.lines}
                  program={program}
                  setProgram={setProgram}
                  lineNumberMap={lineNumberMap}
                  activeInsertSelector={activeInsertSelector}
                  onSelectInsertTarget={onSelectInsertTarget}
                  onSelectValue={onSelectValue}
                  readOnly={readOnly}
                />
                {!readOnly && onSelectInsertTarget && (
                  <button
                    type="button"
                    onClick={() => onSelectInsertTarget(codeLine.nest!.linesSelector)}
                    className={`flex items-center gap-1.5 w-fit px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                      isNestTargetActive
                        ? "bg-danger text-white shadow"
                        : "bg-2 hover:bg-2-hover text-gray-500 dark:text-gray-300 border border-dashed border-gray-300 dark:border-gray-600"
                    }`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className={`w-4 h-4 transition-transform ${isNestTargetActive ? "rotate-45" : ""}`}
                    >
                      <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
                    </svg>
                    {isNestTargetActive ? "ここへの追加をやめる" : "この中にコードを追加"}
                  </button>
                )}
              </Nested>
            )}
            {!readOnly && codeLine.branchMeta?.isLastInBranch && (
              <div className="flex flex-wrap gap-2 pl-2">
                <button
                  type="button"
                  onClick={() => setProgram(addElifToBranch(program, codeLine.branchMeta!.branchSelector))}
                  className="text-xs font-bold px-2.5 py-1 rounded-xl text-reserved bg-reserved/10 hover:bg-reserved/20 transition-colors"
                >
                  ＋ そうでなくもし
                </button>
                {!codeLine.branchMeta.hasElse && (
                  <button
                    type="button"
                    onClick={() => setProgram(addElseToBranch(program, codeLine.branchMeta!.branchSelector))}
                    className="text-xs font-bold px-2.5 py-1 rounded-xl text-reserved bg-reserved/10 hover:bg-reserved/20 transition-colors"
                  >
                    ＋ そうでなければ
                  </button>
                )}
              </div>
            )}
          </LineWrapper>
        );
      })}
    </>
  );
};

export default LineGroup;