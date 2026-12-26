import { CodeLine } from "@/types/code";
import { ProgramLine } from "@/types/program";
import LineUI from "./LineUI";
import { deleteLineById } from "@/functions/programMutator";
import { ValueEditorTarget } from "@/components/editor/layout/ValueEditorSheet";

type Props = {
  codeLine: CodeLine;
  program: ProgramLine[];
  setProgram: (program: ProgramLine[]) => void;
  onSelectValue?: (target: ValueEditorTarget) => void;
  readOnly?: boolean;
}

const Line = ({ codeLine, program, setProgram, onSelectValue, readOnly }: Props) => {
  const onClick = () => {
    if (confirm("この行を削除しますか？")) {
      setProgram(deleteLineById(program, codeLine.lineId));
    }
  }

  return (
    <div className="relative p-2 bg-2 rounded-2xl flex gap-2 items-center overflow-x-auto whitespace-nowrap">
      <LineUI
        lineContents={codeLine.contents}
        program={program}
        setProgram={setProgram}
        onSelectValue={onSelectValue}
        readOnly={readOnly}
      />
      {!readOnly && (
        <button onClick={onClick} className="sticky ml-auto right-0 text-danger rounded-full backdrop-blur-xl shadow">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7 p-1">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}

export default Line;