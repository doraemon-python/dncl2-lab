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

const LineUI = ({ lineContents, program, setProgram, onSelectValue, readOnly }: Props) => {
  const createSetBySelector = (selector: Array<string | number>) => {
    return (value: any) => {
      if (readOnly) return;
      setProgram(updateBySelector(program, selector, value));
    };
  };

  const handleContextEdit = (
    valueSelector?: Array<string | number>,
    availableVariables?: { [id: string]: string },
    kind: ValueEditorTarget["kind"] = "value"
  ) => {
    if (readOnly || !onSelectValue || !valueSelector) return undefined;
    return (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      onSelectValue({
        valueSelector,
        availableVariables: availableVariables || {},
        kind,
      });
    };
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
              <span
                key={index}
                className="inline-flex"
                onContextMenu={handleContextEdit(elem.valueSelector, elem.availableVariables)}
              >
                <NumberBlock value={elem.value} setValue={createSetBySelector(elem.selector)} />
              </span>
            );
          case "string":
            return (
              <span
                key={index}
                className="inline-flex"
                onContextMenu={handleContextEdit(elem.valueSelector, elem.availableVariables)}
              >
                <StringBlock value={elem.value} setValue={createSetBySelector(elem.selector)} />
              </span>
            );
          case "array":
            return (
              <span
                key={index}
                className="inline-flex"
                onContextMenu={handleContextEdit(elem.valueSelector, elem.availableVariables)}
              >
                <ArrayBlock value={elem.value} setValue={createSetBySelector(elem.selector)} />
              </span>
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
              <span
                key={index}
                className="inline-flex"
                onContextMenu={handleContextEdit(elem.valueSelector, elem.availableVariables)}
              >
                <InputBlock />
              </span>
            );
          case "variable-select":
            return (
              <span
                key={index}
                className="inline-flex"
                onContextMenu={handleContextEdit(elem.valueSelector, elem.availableVariables)}
              >
                <VariableSelectBlock
                  choices={elem.choices}
                  value={elem.value}
                  setValue={createSetBySelector(elem.selector)}
                />
              </span>
            );
          case "function-select":
            return (
              <span
                key={index}
                className="inline-flex"
                onContextMenu={handleContextEdit(elem.valueSelector, elem.availableVariables, "function")}
              >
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
              </span>
            );
          case "boolean-select":
            return (
              <span
                key={index}
                className="inline-flex"
                onContextMenu={handleContextEdit(elem.valueSelector, elem.availableVariables)}
              >
                <BooleanSelectBlock value={elem.value} setValue={createSetBySelector(elem.selector)} />
              </span>
            );
          case "operator-select":
            return (
              <span
                key={index}
                className="inline-flex"
                onContextMenu={handleContextEdit(elem.valueSelector, elem.availableVariables, "operator")}
              >
                <OperatorSelectBlock
                  choices={elem.choices}
                  value={elem.value}
                  setValue={createSetBySelector(elem.selector)}
                />
              </span>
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
              <span
                key={index}
                className="inline-flex"
                onContextMenu={handleContextEdit(elem.valueSelector, elem.availableVariables, "operator")}
              >
                <ReservedText text={elem.value} />
              </span>
            );
        }
      })}
    </>
  );
}

export default LineUI;