import { DNCL2Program, Value, ArithmeticOperation, LogicalOperation, ProgramResult } from "@/types/program";

export type RawValue = string | number | boolean;

const MAX_STEPS = 20000;

class ProgramRunner {
    variables: { [id: string]: { name: string, value: RawValue } };
    functions: { [id: string]: { name: string, action: (...arg: any[]) => any } };
    result: ProgramResult;
    idList: string[];
    runningIndex: number = 0;
    steps: number = 0;

    constructor() {
        this.variables = {};
        this.functions = {
            show: {
                name: "表示する",
                action: (arg: any) => {
                    const text = arg === undefined ? "" : String(arg);
                    this.result.push({ index: this.runningIndex, text, type: "log" });
                    return text;
                }
            },
            int: {
                name: "切り捨て",
                action: (arg: any) => {
                    if (typeof arg !== "number" || isNaN(arg)) {
                        throw new Error("「切り捨て」には数値を指定してください。");
                    }
                    return Math.floor(arg);
                }
            },
            str: {
                name: "文字",
                action: (arg: any) => String(arg)
            },
            num: {
                name: "数値",
                action: (arg: any) => {
                    const parsed = Number(arg);
                    if (isNaN(parsed)) {
                        throw new Error(`「${arg}」は数値に変換できません。`);
                    }
                    return parsed;
                }
            },
            sqrt: {
                name: "平方根",
                action: (arg: any) => {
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
                action: (arg: any) => {
                    if (typeof arg !== "number" || isNaN(arg)) {
                        throw new Error("「絶対値」には数値を指定してください。");
                    }
                    return Math.abs(arg);
                }
            },
            round: {
                name: "四捨五入",
                action: (arg: any) => {
                    if (typeof arg !== "number" || isNaN(arg)) {
                        throw new Error("「四捨五入」には数値を指定してください。");
                    }
                    return Math.round(arg);
                }
            },
            len: {
                name: "長さ",
                action: (arg: any) => String(arg).length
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
                case "function":
                    this.runningIndex = this.idList.indexOf(line.lineId);
                    if (!this.functions[line.id]) {
                        throw new Error("この関数は存在しません。");
                    }
                    if (line.arg !== undefined) {
                        this.functions[line.id].action(this.getRawValue(line.arg));
                    } else {
                        this.functions[line.id].action();
                    }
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
            }
        }

        if (value.operation === "variable") {
            if (!this.variables[value.id]) {
                throw new Error("この変数は存在しません。");
            }
            return this.variables[value.id].value;
        } else if (value.operation === "function") {
            if (!this.functions[value.id]) {
                throw new Error("この関数は存在しません。");
            }
            return this.functions[value.id].action(this.getRawValue(value.arg));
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
            case "modulo":
                if (value2 === 0) {
                    throw new Error("0で割った余りは計算できません。");
                }
                return (value1 as number) % (value2 as number);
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