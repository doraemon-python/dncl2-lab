import { DNCL2Program, Value } from "@/types/program";
import { Code, LineContents, BlockElem, TextElem } from "@/types/code";
import { DIRECTION_LABELS, FUNCTION_LABELS, OPERATOR_LABELS, VALUE_FUNCTION_LABELS } from "@/const/dncl2";

class ProgramConverter {
    variables: { [id: string]: string };
    functions: { [id: string]: string };
    valueFunctions: { [id: string]: string };

    constructor() {
        this.variables = {};
        this.functions = { ...FUNCTION_LABELS };
        this.valueFunctions = { ...VALUE_FUNCTION_LABELS };
    }

    convert(program: DNCL2Program, selector: Array<string | number> = []): Code {
        const code: Code = [];

        program.forEach((programLine, index) => {
            const canMoveUp = index > 0;
            const canMoveDown = index < program.length - 1;

            switch (programLine.type) {
                case "assign-variable": {
                    const varsBefore = { ...this.variables };
                    this.variables[programLine.target.id] = programLine.target.name;
                    code.push({
                        lineId: programLine.lineId,
                        canMoveUp,
                        canMoveDown,
                        contents: [
                            { type: "variable", value: programLine.target.name, selector: [...selector, index, "target", "name"] },
                            { type: "plain", value: "=" },
                            ...this.valueToUI(programLine.value, [...selector, index, "value"], false, varsBefore),
                        ]
                    });
                    break;
                }
                case "reassign-variable":
                    code.push({
                        lineId: programLine.lineId,
                        canMoveUp,
                        canMoveDown,
                        contents: [
                            {
                                selector: [...selector, index, "target", "id"],
                                type: "variable-select",
                                choices: { ...this.variables },
                                value: programLine.target.id,
                            },
                            { type: "plain", value: "=" },
                            ...this.valueToUI(programLine.value, [...selector, index, "value"]),
                        ]
                    });
                    break;
                case "function":
                    code.push({
                        lineId: programLine.lineId,
                        canMoveUp,
                        canMoveDown,
                        contents: [
                            {
                                selector: [...selector, index, "id"],
                                type: "function-select",
                                choices: this.functions,
                                value: programLine.id,
                                children: programLine.arg === undefined ? undefined : this.valueToUI(programLine.arg, [...selector, index, "arg"]),
                            },
                        ]
                    });
                    break;
                case "break":
                    code.push({
                        lineId: programLine.lineId,
                        canMoveUp,
                        canMoveDown,
                        contents: [
                            { type: "reserved", value: "処理から抜け出す" },
                        ]
                    });
                    break;
                case "branch": {
                    const branchSelector = [...selector, index];
                    const hasElif = Boolean(programLine.elif && programLine.elif.length > 0);
                    const hasElse = Boolean(programLine.else);
                    code.push({
                        lineId: programLine.if.ifId,
                        canMoveUp,
                        canMoveDown,
                        branchMeta: {
                            branchSelector,
                            kind: "if",
                            hasElse,
                            isLastInBranch: !hasElif && !hasElse,
                        },
                        contents: [
                            { type: "reserved", value: "もし" },
                            ...this.valueToUI(programLine.if.condition, [...branchSelector, "if", "condition"]),
                            { type: "reserved", value: "なら" },
                        ],
                        nest: {
                            info: { why: "if" },
                            linesSelector: [...branchSelector, "if", "lines"],
                            lines: this.convert(programLine.if.lines, [...branchSelector, "if", "lines"]),
                        }
                    });
                    if (programLine.elif) {
                        programLine.elif.forEach((elifLine, elifIndex) => {
                            const isLastElif = elifIndex === programLine.elif!.length - 1;
                            code.push({
                                lineId: elifLine.elifId,
                                canMoveUp: false,
                                canMoveDown: false,
                                branchMeta: {
                                    branchSelector,
                                    kind: "elif",
                                    hasElse,
                                    isLastInBranch: isLastElif && !hasElse,
                                },
                                contents: [
                                    { type: "reserved", value: "そうでなくもし" },
                                    ...this.valueToUI(elifLine.condition, [...branchSelector, "elif", elifIndex, "condition"]),
                                    { type: "reserved", value: "なら" },
                                ],
                                nest: {
                                    info: { why: "elif", elifId: elifLine.elifId },
                                    linesSelector: [...branchSelector, "elif", elifIndex, "lines"],
                                    lines: this.convert(elifLine.lines, [...branchSelector, "elif", elifIndex, "lines"]),
                                }
                            });
                        });
                    }
                    if (programLine.else) {
                        code.push({
                            lineId: programLine.else.elseId,
                            canMoveUp: false,
                            canMoveDown: false,
                            branchMeta: {
                                branchSelector,
                                kind: "else",
                                hasElse: true,
                                isLastInBranch: true,
                            },
                            contents: [
                                { type: "reserved", value: "そうでなければ" },
                            ],
                            nest: {
                                info: { why: "else" },
                                linesSelector: [...branchSelector, "else", "lines"],
                                lines: this.convert(programLine.else.lines, [...branchSelector, "else", "lines"]),
                            }
                        });
                    }
                    break;
                }
                case "while":
                    code.push({
                        lineId: programLine.lineId,
                        canMoveUp,
                        canMoveDown,
                        contents: [
                            ...this.valueToUI(programLine.condition, [...selector, index, "condition"]),
                            { type: "reserved", value: "の間繰り返す" },
                        ],
                        nest: {
                            info: { why: "while" },
                            linesSelector: [...selector, index, "lines"],
                            lines: this.convert(programLine.lines, [...selector, index, "lines"]),
                        }
                    });
                    break;
                case "for": {
                    const varsBefore = { ...this.variables };
                    this.variables[programLine.variable.id] = programLine.variable.name;
                    code.push({
                        lineId: programLine.lineId,
                        canMoveUp,
                        canMoveDown,
                        contents: [
                            { type: "variable", value: programLine.variable.name, selector: [...selector, index, "variable", "name"] },
                            { type: "reserved", value: "を" },
                            ...this.valueToUI(programLine.start, [...selector, index, "start"], false, varsBefore),
                            { type: "reserved", value: "から" },
                            ...this.valueToUI(programLine.end, [...selector, index, "end"], false, varsBefore),
                            { type: "reserved", value: "まで" },
                            ...this.valueToUI(programLine.step, [...selector, index, "step"], false, varsBefore),
                            { type: "reserved", value: "ずつ" },
                            {
                                type: "direction-select",
                                selector: [...selector, index, "direction"],
                                choices: DIRECTION_LABELS,
                                value: programLine.direction,
                            },
                            { type: "reserved", value: "繰り返す" },
                        ],
                        nest: {
                            info: { why: "for" },
                            linesSelector: [...selector, index, "lines"],
                            lines: this.convert(programLine.lines, [...selector, index, "lines"]),
                        }
                    });
                    break;
                }
            }
        });

        return code;
    }

    valueToUI = (
        value: Value,
        selector: Array<string | number>,
        isNestedOp: boolean = false,
        availableVars?: { [id: string]: string }
    ): LineContents => {
        const vars = availableVars ? { ...availableVars } : { ...this.variables };
        const codeValue: LineContents = [];

        if ("type" in value) {
            switch (value.type) {
                case "string":
                    codeValue.push({
                        selector: [...selector, "value"],
                        valueSelector: selector,
                        availableVariables: vars,
                        type: "string",
                        value: value.value,
                    });
                    break;
                case "number":
                    codeValue.push({
                        selector: [...selector, "value"],
                        valueSelector: selector,
                        availableVariables: vars,
                        type: "number",
                        value: value.value,
                    });
                    break;
                case "boolean":
                    codeValue.push({
                        selector: [...selector, "value"],
                        valueSelector: selector,
                        availableVariables: vars,
                        type: "boolean-select",
                        value: value.value,
                    });
                    break;
            }
            return codeValue;
        }

        switch (value.operation) {
            case "function":
                codeValue.push({
                    selector: [...selector, "id"],
                    valueSelector: selector,
                    availableVariables: vars,
                    type: "function-select",
                    value: value.id,
                    children: this.valueToUI(value.arg, [...selector, "arg"], false, vars),
                    choices: this.valueFunctions,
                });
                break;
            case "variable":
                codeValue.push({
                    selector: [...selector, "id"],
                    valueSelector: selector,
                    availableVariables: vars,
                    type: "variable-select",
                    choices: vars,
                    value: value.id,
                });
                break;
            default: {
                const expr = this.valuesToUIWithOperator(value.values, selector, value.operation, vars);
                if (isNestedOp) {
                    codeValue.push(
                        { type: "plain", value: "(" },
                        ...expr,
                        { type: "plain", value: ")" },
                    );
                } else {
                    codeValue.push(...expr);
                }
                break;
            }
        }

        return codeValue;
    }

    valuesToUIWithOperator = (
        values: [Value, Value],
        selector: Array<string | number>,
        operation: keyof typeof OPERATOR_LABELS,
        vars: { [id: string]: string }
    ): Array<BlockElem | TextElem> => {
        const [value1, value2] = values;

        return [
            ...this.valueToUI(value1, [...selector, "values", 0], true, vars),
            {
                type: "operator-select",
                selector: [...selector, "operation"],
                valueSelector: selector,
                availableVariables: vars,
                choices: OPERATOR_LABELS,
                value: operation,
            },
            ...this.valueToUI(value2, [...selector, "values", 1], true, vars),
        ];
    }
}

export default ProgramConverter;
