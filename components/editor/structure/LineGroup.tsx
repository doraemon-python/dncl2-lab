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
                  activeInsertSelector={activeInsertSelector}
                  onSelectInsertTarget={onSelectInsertTarget}
                  onSelectValue={onSelectValue}
                  readOnly={readOnly}
                />
                {!readOnly && onSelectInsertTarget && (
                  <button
                    type="button"
                    onClick={() => onSelectInsertTarget(codeLine.nest!.linesSelector)}
                    title={isNestTargetActive ? "追加をやめる" : "このブロック内にコードを追加"}
                    aria-label={isNestTargetActive ? "追加をやめる" : "このブロック内にコードを追加"}
                    className={`block p-1 w-fit rounded-full duration-300 ${
                      isNestTargetActive ? "rotate-45 bg-danger text-white" : "bg-2"
                    }`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                      <path fillRule="evenodd" d="M12 3.75a.75.75 0 01.75.75v6.75h6.75a.75.75 0 010 1.5h-6.75v6.75a.75.75 0 01-1.5 0v-6.75H4.5a.75.75 0 010-1.5h6.75V4.5a.75.75 0 01.75-.75z" clipRule="evenodd" />
                    </svg>
                  </button>
                )}
              </Nested>
            )}
            {!readOnly && codeLine.branchMeta?.isLastInBranch && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setProgram(addElifToBranch(program, codeLine.branchMeta!.branchSelector))}
                  className="text-xs px-2 py-1 rounded-xl text-reserved bg-reserved/10"
                >
                  ＋ そうでなくもし
                </button>
                {!codeLine.branchMeta.hasElse && (
                  <button
                    type="button"
                    onClick={() => setProgram(addElseToBranch(program, codeLine.branchMeta!.branchSelector))}
                    className="text-xs px-2 py-1 rounded-xl text-reserved bg-reserved/10"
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