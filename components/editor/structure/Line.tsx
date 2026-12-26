import { CodeLine } from "@/types/code";
import { ProgramLine } from "@/types/program";
import LineUI from "./LineUI";
import { deleteLineById, moveLineById } from "@/functions/programMutator";
import { ValueEditorTarget } from "@/components/editor/layout/ValueEditorSheet";

type Props = {
  codeLine: CodeLine;
  lineNumber?: number;
  program: ProgramLine[];
  setProgram: (program: ProgramLine[]) => void;
  onSelectValue?: (target: ValueEditorTarget) => void;
  readOnly?: boolean;
}

const Line = ({ codeLine, lineNumber, program, setProgram, onSelectValue, readOnly }: Props) => {
  const onDelete = () => {
    setProgram(deleteLineById(program, codeLine.lineId));
  };

  const onMove = (direction: "up" | "down") => {
    setProgram(moveLineById(program, codeLine.lineId, direction));
  };

  return (
    <div className="relative p-2 bg-2 rounded-2xl flex gap-2 items-center overflow-x-auto whitespace-nowrap">
      {lineNumber !== undefined && (
        <span className="text-xs font-mono text-gray-400 dark:text-gray-500 w-5 text-right select-none shrink-0">
          {lineNumber}
        </span>
      )}
      <LineUI
        lineContents={codeLine.contents}
        program={program}
        setProgram={setProgram}
        onSelectValue={onSelectValue}
        readOnly={readOnly}
      />
      {!readOnly && (
        <div className="sticky ml-auto right-0 flex items-center gap-1 pl-2 bg-gradient-to-l from-white via-white/95 dark:from-depth-2-dark dark:via-depth-2-dark/95 to-transparent">
          {codeLine.canMoveUp && (
            <button
              type="button"
              onClick={() => onMove("up")}
              title="上に移動"
              aria-label="上に移動"
              className="text-gray-500 hover:text-main rounded-full p-1 hover:bg-3 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
              </svg>
            </button>
          )}
          {codeLine.canMoveDown && (
            <button
              type="button"
              onClick={() => onMove("down")}
              title="下に移動"
              aria-label="下に移動"
              className="text-gray-500 hover:text-main rounded-full p-1 hover:bg-3 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </button>
          )}
          <button
            type="button"
            onClick={onDelete}
            title="この行を削除"
            aria-label="この行を削除"
            className="text-danger hover:bg-danger/10 rounded-full p-1 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

export default Line;