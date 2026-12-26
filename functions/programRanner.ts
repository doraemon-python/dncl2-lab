import { DNCL2Program, Value, ArithmeticOperation, LogicalOperation, ProgramResult } from "@/types/program";

export type RawValue = string | number | boolean | RawValue[];

export type RunnerOptions = {
    inputs?: Array<string | number>;
    onInput?: (promptText?: string) => string | null;
    randomFn?: () => number;
};

const MAX_STEPS = 20000;

export const formatRawValue = (val: RawValue): string => {
    if (Array.isArray(val)) {
        return `[${val.map((v) => (typeof v === "string" ? `"${v}"` : formatRawValue(v))).join(", ")}]`;
    }
    return String(val);
};

const parseArrayLiteral = (raw: string): RawValue[] => {
    const trimmed = raw.trim();
    if (trimmed === "") return [];
    try {
        const parsed = JSON.parse(`[${trimmed}]`);
        if (Array.isArray(parsed)) {
            return parsed;
        }
    } catch {
        // fallback below
    }
    try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
            return parsed;
        }
    } catch {
        // fall through to error
    }
    throw new Error(`配列「[${raw}]」の形式が正しくありません（例: 10, 20, 30）。`);
};

const cloneRawValue = (val: RawValue): RawValue => {
    if (Array.isArray(val)) return val.map(cloneRawValue);
    return val;
};

const fillArrayRecursive = (arr: RawValue[], fillVal: RawValue): RawValue[] => {
    return arr.map((item) =>
        Array.isArray(item) ? fillArrayRecursive(item, fillVal) : cloneRawValue(fillVal)
    );
};

class ProgramRunner {
    variables: { [id: string]: { name: string, value: RawValue } };
    functions: { [id: string]: { name: string, action: (...args: any[]) => any } };
    result: ProgramResult;
    idList: string[];
    runningIndex: number = 0;
    steps: number = 0;

    private inputQueue: Array<string | number>;
    private onInput?: (promptText?: string) => string | null;
    private randomFn: () => number;

    constructor(options?: RunnerOptions) {
        this.inputQueue = options?.inputs ? [...options.inputs] : [];
        this.onInput = options?.onInput;
        this.randomFn = options?.randomFn ?? Math.random;

        this.variables = {};
        this.functions = {
            show: {
                name: "表示する",
                action: (...args: RawValue[]) => {
                    const text = args.map((a) => (a === undefined ? "" : formatRawValue(a))).join("");
                    this.result.push({ index: this.runningIndex, text, type: "log" });
                    return text;
                }
            },
            len: {
                name: "要素数",
                action: (arg: RawValue) => {
                    if (Array.isArray(arg) || typeof arg === "string") {
                        return arg.length;
                    }
                    throw new Error("「要素数」には配列または文字列を指定してください。");
                }
            },
            int: {
                name: "整数",
                action: (arg: RawValue) => {
                    if (typeof arg === "number" && !isNaN(arg)) {
                        return Math.floor(arg);
                    }
                    if (typeof arg === "string" && arg.trim() !== "" && !isNaN(Number(arg))) {
                        return Math.floor(Number(arg));
                    }
                    throw new Error("「整数」には数値または数値文字列を指定してください。");
                }
            },
            random: {
                name: "乱数",
                action: () => this.randomFn()
            },
            str: {
                name: "文字",
                action: (arg: RawValue) => formatRawValue(arg)
            },
            num: {
                name: "数値",
                action: (arg: RawValue) => {
                    const parsed = Number(arg);
                    if (isNaN(parsed)) {
                        throw new Error(`「${arg}」は数値に変換できません。`);
                    }
                    return parsed;
                }
            },
            sqrt: {
                name: "平方根",
                action: (arg: RawValue) => {
                    if (typeof arg !== "number" || isNaN(arg)) {
                        throw new Error("「平方根」には数値を指定してください。");
                    }
                    if (arg < 0) {
                        throw new Error("負の数の平方根は計算できません。");
                    }
                    return Math.sqrt(arg);
                }
            },
            abs: {
                name: "絶対値",
                action: (arg: RawValue) => {
                    if (typeof arg !== "number" || isNaN(arg)) {
                        throw new Error("「絶対値」には数値を指定してください。");
                    }
                    return Math.abs(arg);
                }
            },
            round: {
                name: "四捨五入",
                action: (arg: RawValue) => {
                    if (typeof arg !== "number" || isNaN(arg)) {
                        throw new Error("「四捨五入」には数値を指定してください。");
                    }
                    return Math.round(arg);
                }
            },
        };
        this.result = [];
        this.idList = [];
    }

    private tick() {
        this.steps += 1;
        if (this.steps > MAX_STEPS) {
            throw new Error("無限ループの可能性があります（実行回数が上限を超えました）。");
        }
    }

    private readExternalInput(promptText?: string): RawValue {
        if (this.inputQueue.length > 0) {
            const val = this.inputQueue.shift()!;
            if (typeof val === "number") return val;
            const trimmed = val.trim();
            if (trimmed !== "" && !isNaN(Number(trimmed))) {
                return Number(trimmed);
            }
            return val;
        }
        if (this.onInput) {
            const input = this.onInput(promptText);
            if (input === null) {
                throw new Error("外部からの入力がキャンセルされました。");
            }
            const trimmed = input.trim();
            if (trimmed !== "" && !isNaN(Number(trimmed))) {
                return Number(trimmed);
            }
            return input;
        }
        throw new Error("外部からの入力値が指定されていません。");
    }

    private resolveIndices(indices: Value[]): number[] {
        return indices.map((idxExpr) => {
            const raw = this.getRawValue(idxExpr);
            if (typeof raw !== "number" || !Number.isInteger(raw)) {
                throw new Error("配列の添字には整数を指定してください。");
            }
            return raw;
        });
    }

    run(program: DNCL2Program, isNested: boolean = false): "break" | undefined {
        if (!isNested) {
            this.idList = this.createIdList(program);
            this.steps = 0;
        }

        for (const line of program) {
            this.tick();
            switch (line.type) {
                case "assign-variable":
                    this.runningIndex = this.idList.indexOf(line.lineId);
                    this.variables[line.target.id] = { name: line.target.name, value: this.getRawValue(line.value) };
                    break;
                case "reassign-variable":
                    this.runningIndex = this.idList.indexOf(line.lineId);
                    if (!this.variables[line.target.id]) {
                        throw new Error("再代入先の変数が存在しません。変数を先に定義してください。");
                    }
                    this.variables[line.target.id].value = this.getRawValue(line.value);
                    break;
                case "multi-assign":
                    this.runningIndex = this.idList.indexOf(line.lineId);
                    for (const item of line.assignments) {
                        this.variables[item.target.id] = {
                            name: item.target.name,
                            value: this.getRawValue(item.value),
                        };
                    }
                    break;
                case "assign-array-element": {
                    this.runningIndex = this.idList.indexOf(line.lineId);
                    const targetVar = this.variables[line.target.id];
                    if (!targetVar || !Array.isArray(targetVar.value)) {
                        throw new Error("指定された変数は配列ではありません。");
                    }
                    const idxs = this.resolveIndices(line.indices);
                    const newValue = this.getRawValue(line.value);
                    let container: RawValue[] = targetVar.value;
                    for (let d = 0; d < idxs.length - 1; d++) {
                        const i = idxs[d];
                        if (i < 0 || i >= container.length || !Array.isArray(container[i])) {
                            throw new Error(`配列の添字 ${i} は範囲外です。`);
                        }
                        container = container[i] as RawValue[];
                    }
                    const lastIdx = idxs[idxs.length - 1];
                    if (lastIdx < 0 || lastIdx >= container.length) {
                        throw new Error(`配列の添字 ${lastIdx} は範囲外です（0〜${container.length - 1}）。`);
                    }
                    container[lastIdx] = newValue;
                    break;
                }
                case "fill-array": {
                    this.runningIndex = this.idList.indexOf(line.lineId);
                    const targetVar = this.variables[line.target.id];
                    if (!targetVar || !Array.isArray(targetVar.value)) {
                        throw new Error("指定された変数は配列ではありません。");
                    }
                    const fillVal = this.getRawValue(line.value);
                    targetVar.value = fillArrayRecursive(targetVar.value, fillVal);
                    break;
                }
                case "function":
                    this.runningIndex = this.idList.indexOf(line.lineId);
                    if (!this.functions[line.id]) {
                        throw new Error("この関数は存在しません。");
                    }
                    if (line.args !== undefined) {
                        const evaluated = line.args.map((a) => this.getRawValue(a));
                        this.functions[line.id].action(...evaluated);
                    } else if (line.arg !== undefined) {
                        this.functions[line.id].action(this.getRawValue(line.arg));
                    } else {
                        this.functions[line.id].action();
                    }
                    break;
                case "comment":
                    // 共通テスト表記: # 以降のコメントは処理の対象とならない
                    break;
                case "branch": {
                    let isFinished = false;
                    this.runningIndex = this.idList.indexOf(line.if.ifId);
                    if (this.getRawValue(line.if.condition)) {
                        isFinished = true;
                        const res = this.run(line.if.lines, true);
                        if (res === "break") { return "break"; }
                    }
                    if (!isFinished && line.elif) {
                        for (const elif of line.elif) {
                            this.runningIndex = this.idList.indexOf(elif.elifId);
                            if (this.getRawValue(elif.condition)) {
                                isFinished = true;
                                const res = this.run(elif.lines, true);
                                if (res === "break") { return "break"; }
                                break;
                            }
                        }
                    }
                    if (!isFinished && line.else) {
                        this.runningIndex = this.idList.indexOf(line.else.elseId);
                        const res = this.run(line.else.lines, true);
                        if (res === "break") { return "break"; }
                    }
                    break;
                }
                case "while":
                    this.runningIndex = this.idList.indexOf(line.lineId);
                    while (this.getRawValue(line.condition)) {
                        this.tick();
                        const whileReturn = this.run(line.lines, true);
                        if (whileReturn === "break") { break; }
                        this.runningIndex = this.idList.indexOf(line.lineId);
                    }
                    break;
                case "for": {
                    this.runningIndex = this.idList.indexOf(line.lineId);
                    const start = this.getRawValue(line.start);
                    const end = this.getRawValue(line.end);
                    const step = this.getRawValue(line.step);
                    if (typeof start !== "number" || typeof end !== "number" || typeof step !== "number") {
                        throw new Error("順次繰り返しの初期値・終了値・差分は数値である必要があります。");
                    }
                    if (step <= 0) {
                        throw new Error("順次繰り返しの差分は0より大きい数値にしてください。");
                    }
                    if (line.direction === "up") {
                        for (let v = start; v <= end; v += step) {
                            this.tick();
                            this.variables[line.variable.id] = { name: line.variable.name, value: v };
                            const res = this.run(line.lines, true);
                            if (res === "break") { break; }
                        }
                    } else {
                        for (let v = start; v >= end; v -= step) {
                            this.tick();
                            this.variables[line.variable.id] = { name: line.variable.name, value: v };
                            const res = this.run(line.lines, true);
                            if (res === "break") { break; }
                        }
                    }
                    break;
                }
                case "break":
                    this.runningIndex = this.idList.indexOf(line.lineId);
                    return "break";
            }
        }

        return undefined;
    }

    getRawValue = (value: Value): RawValue => {
        if ("type" in value) {
            switch (value.type) {
                case "string":
                    return value.value;
                case "number": {
                    const trimmed = value.value.trim();
                    if (trimmed === "") {
                        throw new Error("数値が入力されていません。");
                    }
                    const number = Number(trimmed);
                    if (isNaN(number)) {
                        throw new Error(`「${value.value}」は数値に変換できません。`);
                    }
                    return number;
                }
                case "boolean":
                    return value.value === "true";
                case "array":
                    return parseArrayLiteral(value.value);
                case "input":
                    return this.readExternalInput(value.prompt);
            }
        }

        if (value.operation === "variable") {
            if (!this.variables[value.id]) {
                throw new Error("この変数は存在しません。");
            }
            return this.variables[value.id].value;
        } else if (value.operation === "array-access") {
            const targetVar = this.variables[value.id];
            if (!targetVar || !Array.isArray(targetVar.value)) {
                throw new Error("指定された変数は配列ではありません。");
            }
            const idxs = this.resolveIndices(value.indices);
            let current: RawValue = targetVar.value;
            for (const i of idxs) {
                if (!Array.isArray(current) || i < 0 || i >= current.length) {
                    throw new Error(`配列の添字 ${i} は範囲外です。`);
                }
                current = current[i];
            }
            return current;
        } else if (value.operation === "not") {
            const val = this.getRawValue(value.value);
            if (typeof val !== "boolean") {
                throw new Error("「not」は条件式（真偽値）に対して使用してください。");
            }
            return !val;
        } else if (value.operation === "function") {
            if (!this.functions[value.id]) {
                throw new Error("この関数は存在しません。");
            }
            if (value.args !== undefined) {
                return this.functions[value.id].action(...value.args.map((a) => this.getRawValue(a)));
            }
            if (value.arg !== undefined) {
                return this.functions[value.id].action(this.getRawValue(value.arg));
            }
            return this.functions[value.id].action();
        }

        const value1 = this.getRawValue(value.values[0]);
        const value2 = this.getRawValue(value.values[1]);
        checkType(value1, value2, value.operation);

        switch (value.operation) {
            case "add":
                return (value1 as any) + (value2 as any);
            case "subtract":
                return (value1 as number) - (value2 as number);
            case "multiply":
                return (value1 as number) * (value2 as number);
            case "divide":
                if (value2 === 0) {
                    throw new Error("0で割ることはできません。");
                }
                return (value1 as number) / (value2 as number);
            case "int-divide":
                if (value2 === 0) {
                    throw new Error("0で割ることはできません。");
                }
                return Math.floor((value1 as number) / (value2 as number));
            case "modulo": {
                if (value2 === 0) {
                    throw new Error("0で割った余りは計算できません。");
                }
                const a = value1 as number;
                const b = value2 as number;
                return a - Math.floor(a / b) * b;
            }
            case "power":
                return Math.pow(value1 as number, value2 as number);
            case "and":
                return Boolean(value1 && value2);
            case "or":
                return Boolean(value1 || value2);
            case "bigger":
                return value1 > value2;
            case "smaller":
                return value1 < value2;
            case "equal":
                return value1 === value2;
            case "not-equal":
                return value1 !== value2;
            case "bigger-equal":
                return value1 >= value2;
            case "smaller-equal":
                return value1 <= value2;
        }
    }

    createIdList(program: DNCL2Program) {
        const IdList: string[] = [];

        for (const line of program) {
            switch (line.type) {
                case "function":
                case "assign-variable":
                case "reassign-variable":
                case "multi-assign":
                case "assign-array-element":
                case "fill-array":
                case "comment":
                case "break":
                    IdList.push(line.lineId);
                    break;
                case "branch":
                    IdList.push(line.if.ifId);
                    IdList.push(...this.createIdList(line.if.lines));
                    line.elif?.forEach(elif => {
                        IdList.push(elif.elifId, ...this.createIdList(elif.lines));
                    });
                    if (line.else) {
                        IdList.push(line.else.elseId, ...this.createIdList(line.else.lines));
                    }
                    break;
                case "while":
                case "for":
                    IdList.push(line.lineId, ...this.createIdList(line.lines));
                    break;
            }
        }

        return IdList;
    }
}

export default ProgramRunner;

const checkType = (value1: RawValue, value2: RawValue, operation: ArithmeticOperation | LogicalOperation): void => {
    switch (operation) {
        case "add":
            if (typeof value1 !== typeof value2) {
                throw new Error("種類の違う値を足し合わせることはできません。");
            }
            if (typeof value1 !== "number" && typeof value1 !== "string") {
                throw new Error("足し算は数値同士または文字列同士で行ってください。");
            }
            break;
        case "subtract":
        case "multiply":
        case "divide":
        case "int-divide":
        case "modulo":
        case "power":
            if (typeof value1 !== "number" || typeof value2 !== "number") {
                throw new Error("この計算は数値以外で行うことはできません。");
            }
            break;
        case "and":
        case "or":
            if (typeof value1 !== "boolean" || typeof value2 !== "boolean") {
                throw new Error("この計算は真偽値以外で行うことはできません。");
            }
            break;
        case "bigger":
        case "smaller":
        case "bigger-equal":
        case "smaller-equal":
            if (typeof value1 !== "number" || typeof value2 !== "number") {
                throw new Error("大小比較は数値同士で行ってください。");
            }
            break;
        case "equal":
        case "not-equal":
            break;
    }
};