import { ProgramLine } from "@/types/program";
import { LineContents } from "@/types/code";
import {
  VariableBlock,
  VariableSelectBlock,
  StringBlock,
  NumberBlock,
  FunctionSelectBlock,
  BooleanSelectBlock,
  OperatorSelectBlock,
  DirectionSelectBlock,
  ArrayBlock,
  CommentBlock,
  InputBlock,
} from "@/components/editor/block";
import { ReservedText } from "@/components/editor/text";
import {
  addArgumentToFunctionLine,
  removeLastArgumentFromFunctionLine,
  updateBySelector,
} from "@/functions/programMutator";
import { ValueEditorTarget } from "@/components/editor/layout/ValueEditorSheet";

type Props = {
  lineContents: LineContents;
  program: ProgramLine[];
  setProgram: (program: ProgramLine[]) => void;
  onSelectValue?: (target: ValueEditorTarget) => void;
  readOnly?: boolean;
}

const EditValueButton = ({
  onClick,
  title = "値・式を変更",
}: {
  onClick: () => void;
  title?: string;
}) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    aria-label={title}
    className="w-5 h-5 -ml-1 rounded-full bg-gray-200/80 dark:bg-gray-700/80 hover:bg-main hover:text-white text-gray-500 dark:text-gray-300 flex items-center justify-center text-xs transition-colors shrink-0"
  >
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
      <path d="M2.695 14.763l-1.262 3.154a.5.5 0 00.65.65l3.155-1.262a4 4 0 001.343-.885L17.5 5.5a2.121 2.121 0 00-3-3L3.58 13.42a4 4 0 00-.885 1.343z" />
    </svg>
  </button>
);

const LineUI = ({ lineContents, program, setProgram, onSelectValue, readOnly }: Props) => {
  const createSetBySelector = (selector: Array<string | number>) => {
    return (value: any) => {
      if (readOnly) return;
      setProgram(updateBySelector(program, selector, value));
    };
  };

  const renderEditBtn = (
    valueSelector?: Array<string | number>,
    availableVariables?: { [id: string]: string },
    kind: ValueEditorTarget["kind"] = "value"
  ) => {
    if (readOnly || !onSelectValue || !valueSelector) return null;
    return (
      <EditValueButton
        title={kind === "operator" ? "演算を変更・解除" : "値の種類を変更・演算や関数で包む"}
        onClick={() =>
          onSelectValue({
            valueSelector,
            availableVariables: availableVariables || {},
            kind,
          })
        }
      />
    );
  };

  return (
    <>
      {lineContents.map((elem, index) => {
        switch (elem.type) {
          case "variable":
            return (
              <VariableBlock
                key={index}
                value={elem.value}
                setValue={createSetBySelector(elem.selector)}
              />
            );
          case "number":
            return (
              <div key={index} className="inline-flex items-center gap-1">
                <NumberBlock value={elem.value} setValue={createSetBySelector(elem.selector)} />
                {renderEditBtn(elem.valueSelector, elem.availableVariables)}
              </div>
            );
          case "string":
            return (
              <div key={index} className="inline-flex items-center gap-1">
                <StringBlock value={elem.value} setValue={createSetBySelector(elem.selector)} />
                {renderEditBtn(elem.valueSelector, elem.availableVariables)}
              </div>
            );
          case "array":
            return (
              <div key={index} className="inline-flex items-center gap-1">
                <ArrayBlock value={elem.value} setValue={createSetBySelector(elem.selector)} />
                {renderEditBtn(elem.valueSelector, elem.availableVariables)}
              </div>
            );
          case "comment":
            return (
              <CommentBlock
                key={index}
                value={elem.value}
                setValue={createSetBySelector(elem.selector)}
              />
            );
          case "input":
            return (
              <div key={index} className="inline-flex items-center gap-1">
                <InputBlock />
                {renderEditBtn(elem.valueSelector, elem.availableVariables)}
              </div>
            );
          case "variable-select":
            return (
              <div key={index} className="inline-flex items-center gap-1">
                <VariableSelectBlock
                  choices={elem.choices}
                  value={elem.value}
                  setValue={createSetBySelector(elem.selector)}
                />
                {renderEditBtn(elem.valueSelector, elem.availableVariables)}
              </div>
            );
          case "function-select":
            return (
              <div key={index} className="inline-flex items-center gap-1">
                <FunctionSelectBlock
                  choices={elem.choices}
                  value={elem.value}
                  setValue={createSetBySelector(elem.selector)}
                  onAddArg={
                    !readOnly && elem.supportsMultiArgs && elem.argsSelector
                      ? () => setProgram(addArgumentToFunctionLine(program, elem.argsSelector!))
                      : undefined
                  }
                  onRemoveArg={
                    !readOnly && elem.supportsMultiArgs && elem.argsSelector
                      ? () => setProgram(removeLastArgumentFromFunctionLine(program, elem.argsSelector!))
                      : undefined
                  }
                  canRemoveArg={Boolean(elem.argCount && elem.argCount > 1)}
                >
                  {elem.children && (
                    <LineUI
                      lineContents={elem.children}
                      program={program}
                      setProgram={setProgram}
                      onSelectValue={onSelectValue}
                      readOnly={readOnly}
                    />
                  )}
                </FunctionSelectBlock>
                {renderEditBtn(elem.valueSelector, elem.availableVariables, "function")}
              </div>
            );
          case "boolean-select":
            return (
              <div key={index} className="inline-flex items-center gap-1">
                <BooleanSelectBlock value={elem.value} setValue={createSetBySelector(elem.selector)} />
                {renderEditBtn(elem.valueSelector, elem.availableVariables)}
              </div>
            );
          case "operator-select":
            return (
              <div key={index} className="inline-flex items-center gap-1">
                <OperatorSelectBlock
                  choices={elem.choices}
                  value={elem.value}
                  setValue={createSetBySelector(elem.selector)}
                />
                {renderEditBtn(elem.valueSelector, elem.availableVariables, "operator")}
              </div>
            );
          case "direction-select":
            return (
              <DirectionSelectBlock
                key={index}
                choices={elem.choices}
                value={elem.value}
                setValue={createSetBySelector(elem.selector)}
              />
            );
          case "plain":
            return <p key={index}>{elem.value}</p>;
          case "reserved":
            return (
              <div key={index} className="inline-flex items-center gap-1">
                <ReservedText text={elem.value} />
                {renderEditBtn(elem.valueSelector, elem.availableVariables, "operator")}
              </div>
            );
        }
      })}
    </>
  );
}

export default LineUI;