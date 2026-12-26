export type DNCL2Program = Array<ProgramLine>;

export type ProgramResult = Array<{
    index: number,
    text: string,
    type: "log" | "warn" | "error",
}>;

// Lineの定義
export type ProgramLine = NormalLine | NestedLine;
export type NormalLine =
    | AssignVariableLine
    | ReassignVariableLine
    | MultiAssignLine
    | AssignArrayElementLine
    | FillArrayLine
    | FunctionLine
    | CommentLine
    | BreakLine;
export type NestedLine = BranchLine | WhileLine | ForLine;

export type AssignVariableLine = {
    lineId: string,
    type: "assign-variable",
    target: { name: string, id: string },
    value: Value
}

export type ReassignVariableLine = {
    lineId: string,
    type: "reassign-variable",
    target: { id: string },
    value: Value,
}

export type MultiAssignItem = {
    target: { name: string, id: string },
    value: Value,
}

export type MultiAssignLine = {
    lineId: string,
    type: "multi-assign",
    assignments: MultiAssignItem[],
}

export type AssignArrayElementLine = {
    lineId: string,
    type: "assign-array-element",
    target: { id: string },
    indices: Value[],
    value: Value,
}

export type FillArrayLine = {
    lineId: string,
    type: "fill-array",
    target: { id: string },
    value: Value,
}

export type FunctionLine = {
    lineId: string,
    type: "function",
    id: string,
    arg?: Value,
    args?: Value[],
}

export type CommentLine = {
    lineId: string,
    type: "comment",
    text: string,
}

export type BreakLine = {
    lineId: string,
    type: "break",
}

export type BranchLine = {
    type: "branch",
    if: {
        ifId: string,
        condition: Value,
        lines: ProgramLine[]
    },
    elif?: Array<{
        elifId: string,
        condition: Value,
        lines: ProgramLine[]
    }>,
    else?: {
        elseId: string,
        lines: ProgramLine[]
    }
}

export type WhileLine = {
    lineId: string,
    type: "while",
    condition: Value,
    lines: ProgramLine[],
}

export type ForLine = {
    lineId: string,
    type: "for",
    variable: { name: string, id: string },
    start: Value,
    end: Value,
    step: Value,
    direction: "up" | "down",
    lines: ProgramLine[],
}

// Valueの定義
export type NormalValue = {
    type: "string" | "number" | "boolean",
    value: string
} | {
    type: "array",
    value: string, // 例: "10, 20, 30" や "[1, 2], [3, 4]"
} | {
    type: "input",
    prompt?: string,
};

export type CalculatedValue = {
    operation: ArithmeticOperation,
    values: [Value, Value]
} | {
    operation: LogicalOperation,
    values: [Value, Value]
} | {
    operation: "not",
    value: Value,
} | {
    operation: "variable",
    id: string,
} | {
    operation: "array-access",
    id: string,
    indices: Value[],
} | {
    operation: "function",
    id: string,
    arg?: Value,
    args?: Value[],
};

export type Value = NormalValue | CalculatedValue;


// Operationの定義
/**
 * 算術演算（公式表記: +, -, *, /, ÷, %, **）
 */
export type ArithmeticOperation = "add" | "subtract" | "multiply" | "divide" | "int-divide" | "modulo" | "power";
/**
 * 比較・論理二項演算（公式表記: ==, !=, >, <, >=, <=, and, or）
 */
export type LogicalOperation = "and" | "or" | "bigger" | "smaller" | "equal" | "not-equal" | "bigger-equal" | "smaller-equal";

export type BaseOperation = ArithmeticOperation | LogicalOperation;