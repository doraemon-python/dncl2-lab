import { BaseOperation } from "@/types/program";

export const OPERATOR_LABELS: Record<BaseOperation, string> = {
    add: "+",
    subtract: "-",
    multiply: "×",
    divide: "/",
    "int-divide": "÷",
    modulo: "%",
    equal: "==",
    "not-equal": "!=",
    bigger: ">",
    smaller: "<",
    "bigger-equal": ">=",
    "smaller-equal": "<=",
    and: "and",
    or: "or",
};

export const FUNCTION_LABELS: Record<string, string> = {
    show: "表示する",
    int: "切り捨て",
    str: "文字",
    num: "数値",
    sqrt: "平方根",
    abs: "絶対値",
    round: "四捨五入",
    len: "長さ",
};

export const VALUE_FUNCTION_LABELS: Record<string, string> = {
    int: "切り捨て",
    str: "文字",
    num: "数値",
    sqrt: "平方根",
    abs: "絶対値",
    round: "四捨五入",
    len: "長さ",
};

export const DIRECTION_LABELS: Record<"up" | "down", string> = {
    up: "増やしながら",
    down: "減らしながら",
};
