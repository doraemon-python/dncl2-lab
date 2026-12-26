import generateRandomId from "@/functions/generateRandomId";
import { LINE_ID_LENGTH } from "@/const";
import { BranchLine, DNCL2Program, FunctionLine, ProgramLine, Value } from "@/types/program";

export const createLineId = () => generateRandomId(LINE_ID_LENGTH);
export const createVarId = () => "var_" + generateRandomId(10);

export const cloneProgram = <T,>(data: T): T => {
    return JSON.parse(JSON.stringify(data));
};

export const getBySelector = (root: any, selector: Array<string | number>): any => {
    let current = root;
    for (const key of selector) {
        if (current == null) return undefined;
        current = current[key];
    }
    return current;
};

export const updateBySelector = (
    program: DNCL2Program,
    selector: Array<string | number>,
    value: unknown
): DNCL2Program => {
    const next = cloneProgram(program);
    if (selector.length === 0) return next;
    let current: any = next;
    for (let i = 0; i < selector.length - 1; i++) {
        current = current[selector[i]];
        if (current == null) return next;
    }
    current[selector[selector.length - 1]] = value;
    return next;
};

export const appendLineAt = (
    program: DNCL2Program,
    linesSelector: Array<string | number>,
    newLine: ProgramLine
): DNCL2Program => {
    const next = cloneProgram(program);
    const targetLines: ProgramLine[] = linesSelector.length === 0 ? next : getBySelector(next, linesSelector);
    if (Array.isArray(targetLines)) {
        targetLines.push(newLine);
    }
    return next;
};

export const addArgumentToFunctionLine = (
    program: DNCL2Program,
    lineSelector: Array<string | number>
): DNCL2Program => {
    const next = cloneProgram(program);
    const line = getBySelector(next, lineSelector) as FunctionLine | undefined;
    if (!line || line.type !== "function") return next;
    if (line.args) {
        line.args.push({ type: "string", value: "" });
    } else if (line.arg !== undefined) {
        line.args = [line.arg, { type: "string", value: "" }];
        delete line.arg;
    } else {
        line.args = [{ type: "string", value: "" }];
    }
    return next;
};

export const removeLastArgumentFromFunctionLine = (
    program: DNCL2Program,
    lineSelector: Array<string | number>
): DNCL2Program => {
    const next = cloneProgram(program);
    const line = getBySelector(next, lineSelector) as FunctionLine | undefined;
    if (!line || line.type !== "function") return next;
    if (line.args && line.args.length > 1) {
        line.args.pop();
    }
    return next;
};

const deleteLineInArray = (lines: ProgramLine[], lineId: string): ProgramLine[] => {
    const result: ProgramLine[] = [];
    for (const line of lines) {
        if (line.type === "branch") {
            if (line.if.ifId === lineId) {
                continue;
            }
            const nextBranch: BranchLine = {
                ...line,
                if: {
                    ...line.if,
                    lines: deleteLineInArray(line.if.lines, lineId),
                },
            };
            if (line.elif) {
                const remainingElif = line.elif
                    .filter((e) => e.elifId !== lineId)
                    .map((e) => ({ ...e, lines: deleteLineInArray(e.lines, lineId) }));
                nextBranch.elif = remainingElif.length > 0 ? remainingElif : undefined;
            }
            if (line.else) {
                if (line.else.elseId === lineId) {
                    nextBranch.else = undefined;
                } else {
                    nextBranch.else = {
                        ...line.else,
                        lines: deleteLineInArray(line.else.lines, lineId),
                    };
                }
            }
            result.push(nextBranch);
        } else if (line.type === "while" || line.type === "for") {
            if (line.lineId === lineId) {
                continue;
            }
            result.push({
                ...line,
                lines: deleteLineInArray(line.lines, lineId),
            });
        } else {
            if (line.lineId === lineId) {
                continue;
            }
            result.push(line);
        }
    }
    return result;
};

export const deleteLineById = (program: DNCL2Program, lineId: string): DNCL2Program => {
    return deleteLineInArray(cloneProgram(program), lineId);
};

export const addElifToBranch = (
    program: DNCL2Program,
    branchSelector: Array<string | number>
): DNCL2Program => {
    const next = cloneProgram(program);
    const branch = getBySelector(next, branchSelector) as BranchLine | undefined;
    if (!branch || branch.type !== "branch") return next;
    const newElif = {
        elifId: createLineId(),
        condition: { operation: "equal", values: [{ type: "number", value: "1" }, { type: "number", value: "1" }] } as Value,
        lines: [],
    };
    branch.elif = [...(branch.elif || []), newElif];
    return next;
};

export const addElseToBranch = (
    program: DNCL2Program,
    branchSelector: Array<string | number>
): DNCL2Program => {
    const next = cloneProgram(program);
    const branch = getBySelector(next, branchSelector) as BranchLine | undefined;
    if (!branch || branch.type !== "branch" || branch.else) return next;
    branch.else = {
        elseId: createLineId(),
        lines: [],
    };
    return next;
};

export const collectVariables = (program: DNCL2Program): Array<{ id: string; name: string }> => {
    const vars: Array<{ id: string; name: string }> = [];
    const seen = new Set<string>();
    const addVar = (id: string, name: string) => {
        if (!seen.has(id)) {
            seen.add(id);
            vars.push({ id, name });
        }
    };
    const visit = (lines: ProgramLine[]) => {
        for (const line of lines) {
            if (line.type === "assign-variable") {
                addVar(line.target.id, line.target.name);
            } else if (line.type === "multi-assign") {
                line.assignments.forEach((a) => addVar(a.target.id, a.target.name));
            } else if (line.type === "for") {
                addVar(line.variable.id, line.variable.name);
                visit(line.lines);
            } else if (line.type === "while") {
                visit(line.lines);
            } else if (line.type === "branch") {
                visit(line.if.lines);
                line.elif?.forEach((e) => visit(e.lines));
                if (line.else) visit(line.else.lines);
            }
        }
    };
    visit(program);
    return vars;
};

export type NewLineKind =
    | "assign-variable"
    | "reassign-variable"
    | "multi-assign"
    | "assign-array"
    | "assign-array-element"
    | "fill-array"
    | "input"
    | "branch"
    | "while"
    | "for"
    | "show"
    | "comment";

export const createNewLine = (kind: NewLineKind, existingVars: Array<{ id: string; name: string }>): ProgramLine => {
    const firstVarId = existingVars[0]?.id;
    const arrayVar = existingVars.find((v) => /^[A-Z]/.test(v.name)) || existingVars[0];

    switch (kind) {
        case "assign-variable":
            return {
                lineId: createLineId(),
                type: "assign-variable",
                target: {
                    id: createVarId(),
                    name: `x${existingVars.length + 1}`,
                },
                value: { type: "number", value: "0" },
            };
        case "reassign-variable":
            if (!firstVarId) {
                return {
                    lineId: createLineId(),
                    type: "assign-variable",
                    target: { id: createVarId(), name: "x" },
                    value: {
                        operation: "add",
                        values: [{ type: "number", value: "1" }, { type: "number", value: "1" }],
                    },
                };
            }
            return {
                lineId: createLineId(),
                type: "reassign-variable",
                target: { id: firstVarId },
                value: {
                    operation: "add",
                    values: [{ operation: "variable", id: firstVarId }, { type: "number", value: "1" }],
                },
            };
        case "multi-assign":
            return {
                lineId: createLineId(),
                type: "multi-assign",
                assignments: [
                    { target: { id: createVarId(), name: "a" }, value: { type: "number", value: "0" } },
                    { target: { id: createVarId(), name: "b" }, value: { type: "number", value: "0" } },
                ],
            };
        case "assign-array":
            return {
                lineId: createLineId(),
                type: "assign-variable",
                target: {
                    id: createVarId(),
                    name: "Data",
                },
                value: { type: "array", value: "10, 20, 30" },
            };
        case "assign-array-element":
            if (!arrayVar) {
                return {
                    lineId: createLineId(),
                    type: "assign-variable",
                    target: { id: createVarId(), name: "Data" },
                    value: { type: "array", value: "10, 20, 30" },
                };
            }
            return {
                lineId: createLineId(),
                type: "assign-array-element",
                target: { id: arrayVar.id },
                indices: [{ type: "number", value: "0" }],
                value: { type: "number", value: "100" },
            };
        case "fill-array":
            if (!arrayVar) {
                return {
                    lineId: createLineId(),
                    type: "assign-variable",
                    target: { id: createVarId(), name: "Tokuten" },
                    value: { type: "array", value: "0, 0, 0, 0" },
                };
            }
            return {
                lineId: createLineId(),
                type: "fill-array",
                target: { id: arrayVar.id },
                value: { type: "number", value: "0" },
            };
        case "input":
            return {
                lineId: createLineId(),
                type: "assign-variable",
                target: { id: createVarId(), name: "nyuryoku" },
                value: { type: "input" },
            };
        case "show":
            return {
                lineId: createLineId(),
                type: "function",
                id: "show",
                args: [
                    firstVarId
                        ? { operation: "variable", id: firstVarId }
                        : { type: "string", value: "こんにちは" },
                ],
            };
        case "branch":
            return {
                type: "branch",
                if: {
                    ifId: createLineId(),
                    condition: firstVarId
                        ? {
                            operation: "bigger-equal",
                            values: [
                                { operation: "variable", id: firstVarId },
                                { type: "number", value: "0" },
                            ],
                        }
                        : {
                            operation: "equal",
                            values: [{ type: "number", value: "1" }, { type: "number", value: "1" }],
                        },
                    lines: [],
                },
            };
        case "while":
            return {
                lineId: createLineId(),
                type: "while",
                condition: firstVarId
                    ? {
                        operation: "smaller",
                        values: [
                            { operation: "variable", id: firstVarId },
                            { type: "number", value: "10" },
                        ],
                    }
                    : {
                        operation: "smaller",
                        values: [{ type: "number", value: "0" }, { type: "number", value: "5" }],
                    },
                lines: [],
            };
        case "for":
            return {
                lineId: createLineId(),
                type: "for",
                variable: { id: createVarId(), name: "i" },
                start: { type: "number", value: "0" },
                end: { type: "number", value: "4" },
                step: { type: "number", value: "1" },
                direction: "up",
                lines: [],
            };
        case "comment":
            return {
                lineId: createLineId(),
                type: "comment",
                text: "コメントを入力",
            };
    }
};
