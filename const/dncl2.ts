import { BaseOperation } from "@/types/program";

// 大学入試センター「共通テスト用プログラム表記の例示」準拠
export const OPERATOR_LABELS: Record<BaseOperation, string> = {
    add: "+",
    subtract: "-",
    multiply: "*",
    divide: "/",
    "int-divide": "÷",
    modulo: "%",
    power: "**",
    equal: "==",
    "not-equal": "!=",
    bigger: ">",
    smaller: "<",
    "bigger-equal": ">=",
    "smaller-equal": "<=",
    and: "and",
    or: "or",
};

export const STATEMENT_FUNCTION_LABELS: Record<string, string> = {
    show: "表示する",
};

export const VALUE_FUNCTION_LABELS: Record<string, string> = {
    len: "要素数",
    int: "整数",
    random: "乱数",
    str: "文字",
    num: "数値",
    sqrt: "平方根",
    abs: "絶対値",
    round: "四捨五入",
};

export const FUNCTION_LABELS: Record<string, string> = {
    ...STATEMENT_FUNCTION_LABELS,
    ...VALUE_FUNCTION_LABELS,
};

export const NO_ARG_FUNCTIONS = new Set(["random"]);

export const DIRECTION_LABELS: Record<"up" | "down", string> = {
    up: "増やしながら",
    down: "減らしながら",
};
