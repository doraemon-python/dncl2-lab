import generateRandomId from "@/functions/generateRandomId";
import { LINE_ID_LENGTH } from "@/const";
import { BranchLine, DNCL2Program, ProgramLine, Value } from "@/types/program";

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

const getLinePrimaryId = (line: ProgramLine): string => {
    return line.type === "branch" ? line.if.ifId : line.lineId;
};

const moveLineInArray = (
    lines: ProgramLine[],
    lineId: string,
    direction: "up" | "down"
): ProgramLine[] => {
    const idx = lines.findIndex((l) => getLinePrimaryId(l) === lineId);
    if (idx !== -1) {
        const swapIdx = direction === "up" ? idx - 1 : idx + 1;
        if (swapIdx >= 0 && swapIdx < lines.length) {
            const copy = [...lines];
            const tmp = copy[idx];
            copy[idx] = copy[swapIdx];
            copy[swapIdx] = tmp;
            return copy;
        }
        return lines;
    }

    return lines.map((line) => {
        if (line.type === "branch") {
            return {
                ...line,
                if: { ...line.if, lines: moveLineInArray(line.if.lines, lineId, direction) },
                elif: line.elif?.map((e) => ({
                    ...e,
                    lines: moveLineInArray(e.lines, lineId, direction),
                })),
                else: line.else
                    ? { ...line.else, lines: moveLineInArray(line.else.lines, lineId, direction) }
                    : undefined,
            };
        }
        if (line.type === "while" || line.type === "for") {
            return {
                ...line,
                lines: moveLineInArray(line.lines, lineId, direction),
            };
        }
        return line;
    });
};

export const moveLineById = (
    program: DNCL2Program,
    lineId: string,
    direction: "up" | "down"
): DNCL2Program => {
    return moveLineInArray(cloneProgram(program), lineId, direction);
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
    const visit = (lines: ProgramLine[]) => {
        for (const line of lines) {
            if (line.type === "assign-variable") {
                if (!seen.has(line.target.id)) {
                    seen.add(line.target.id);
                    vars.push({ id: line.target.id, name: line.target.name });
                }
            } else if (line.type === "for") {
                if (!seen.has(line.variable.id)) {
                    seen.add(line.variable.id);
                    vars.push({ id: line.variable.id, name: line.variable.name });
                }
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
    | "show"
    | "branch"
    | "while"
    | "for"
    | "break";

export const createNewLine = (kind: NewLineKind, existingVars: Array<{ id: string; name: string }>): ProgramLine => {
    const firstVarId = existingVars[0]?.id;

    switch (kind) {
        case "assign-variable":
            return {
                lineId: createLineId(),
                type: "assign-variable",
                target: {
                    id: createVarId(),
                    name: `変数${existingVars.length + 1}`,
                },
                value: { type: "number", value: "0" },
            };
        case "reassign-variable":
            if (!firstVarId) {
                return {
                    lineId: createLineId(),
                    type: "assign-variable",
                    target: {
                        id: createVarId(),
                        name: "変数1",
                    },
                    value: {
                        operation: "add",
                        values: [
                            { type: "number", value: "1" },
                            { type: "number", value: "1" },
                        ],
                    },
                };
            }
            return {
                lineId: createLineId(),
                type: "reassign-variable",
                target: { id: firstVarId },
                value: {
                    operation: "add",
                    values: [
                        { operation: "variable", id: firstVarId },
                        { type: "number", value: "1" },
                    ],
                },
            };
        case "show":
            return {
                lineId: createLineId(),
                type: "function",
                id: "show",
                arg: firstVarId
                    ? { operation: "variable", id: firstVarId }
                    : { type: "string", value: "こんにちは" },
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
                            values: [
                                { type: "number", value: "1" },
                                { type: "number", value: "1" },
                            ],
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
                        values: [
                            { type: "number", value: "0" },
                            { type: "number", value: "5" },
                        ],
                    },
                lines: [],
            };
        case "for":
            return {
                lineId: createLineId(),
                type: "for",
                variable: {
                    id: createVarId(),
                    name: "i",
                },
                start: { type: "number", value: "1" },
                end: { type: "number", value: "5" },
                step: { type: "number", value: "1" },
                direction: "up",
                lines: [],
            };
        case "break":
            return {
                lineId: createLineId(),
                type: "break",
            };
    }
};
