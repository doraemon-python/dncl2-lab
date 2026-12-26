export type Code = CodeLine[];
export type CodeLine = {
    lineId: string;
    contents: LineContents;
    branchMeta?: {
        branchSelector: Array<string | number>;
        kind: "if" | "elif" | "else";
        hasElse: boolean;
        isLastInBranch: boolean;
    };
    nest?: {
        info: NestInfo;
        linesSelector: Array<string | number>;
        lines: CodeLine[];
    }
};
export type LineContents = Array<BlockElem | TextElem>;
export type NestInfo = {
    why: "if" | "else" | "while" | "for";
} | {
    why: "elif";
    elifId: string;
}

export type BaseBlockElem<T extends string> = {
    type: T;
    selector: Array<string | number>;
    value: string;
    valueSelector?: Array<string | number>;
    availableVariables?: { [id: string]: string };
}
export type BaseSelectBlockElem<T extends string> = BaseBlockElem<T> & {
    choices: { [id: string]: string }
}

export type WriteBlockElem = (
    BaseBlockElem<"variable"> |
    BaseBlockElem<"number" | "string" | "array" | "comment">
)
export type SelectBlockElem = (
    BaseSelectBlockElem<"variable-select"> |
    BaseSelectBlockElem<"function-select"> & {
        children?: Array<BlockElem | TextElem>;
        argsSelector?: Array<string | number>;
        supportsMultiArgs?: boolean;
        argCount?: number;
    } |
    BaseSelectBlockElem<"operator-select"> |
    BaseSelectBlockElem<"direction-select"> |
    Omit<BaseSelectBlockElem<"boolean-select">, "choices">
)

export type InputBlockElem = {
    type: "input";
    selector: Array<string | number>;
    valueSelector?: Array<string | number>;
    availableVariables?: { [id: string]: string };
    value: string;
}

export type BlockElem = WriteBlockElem | SelectBlockElem | InputBlockElem;

export type TextElem = {
    type: "plain" | "reserved";
    value: string;
    valueSelector?: Array<string | number>;
    availableVariables?: { [id: string]: string };
}