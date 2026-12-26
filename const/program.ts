import generateRandomId from "@/functions/generateRandomId";
import { DNCL2Program } from "@/types/program";
import { LINE_ID_LENGTH } from ".";

const getId = () => {
    return generateRandomId(LINE_ID_LENGTH);
}

// 大学入試センター「共通テスト用プログラム表記の例示」準拠の素数判定プログラム
const program: DNCL2Program = [
    { lineId: getId(), type: "comment", text: "2以上の整数 n が素数かどうかを判定する" },
    { lineId: getId(), type: "assign-variable", target: { name: "n", id: "var_n" }, value: { type: "number", value: "7" } },
    {
        lineId: getId(),
        type: "multi-assign",
        assignments: [
            { target: { name: "i", id: "var_i" }, value: { type: "number", value: "2" } },
            { target: { name: "sosu", id: "var_sosu" }, value: { type: "number", value: "1" } },
        ],
    },
    {
        lineId: getId(),
        type: "while",
        condition: {
            operation: "and",
            values: [
                {
                    operation: "smaller",
                    values: [
                        { operation: "variable", id: "var_i" },
                        { operation: "variable", id: "var_n" },
                    ],
                },
                {
                    operation: "equal",
                    values: [
                        { operation: "variable", id: "var_sosu" },
                        { type: "number", value: "1" },
                    ],
                },
            ],
        },
        lines: [
            {
                type: "branch",
                if: {
                    ifId: getId(),
                    condition: {
                        operation: "equal",
                        values: [
                            {
                                operation: "modulo",
                                values: [
                                    { operation: "variable", id: "var_n" },
                                    { operation: "variable", id: "var_i" },
                                ],
                            },
                            { type: "number", value: "0" },
                        ],
                    },
                    lines: [
                        { lineId: getId(), type: "reassign-variable", target: { id: "var_sosu" }, value: { type: "number", value: "0" } },
                    ],
                },
                else: {
                    elseId: getId(),
                    lines: [
                        {
                            lineId: getId(),
                            type: "reassign-variable",
                            target: { id: "var_i" },
                            value: {
                                operation: "add",
                                values: [
                                    { operation: "variable", id: "var_i" },
                                    { type: "number", value: "1" },
                                ],
                            },
                        },
                    ],
                },
            },
        ],
    },
    {
        type: "branch",
        if: {
            ifId: getId(),
            condition: {
                operation: "equal",
                values: [
                    { operation: "variable", id: "var_sosu" },
                    { type: "number", value: "1" },
                ],
            },
            lines: [
                {
                    lineId: getId(),
                    type: "function",
                    id: "show",
                    args: [
                        { operation: "variable", id: "var_n" },
                        { type: "string", value: "は素数です。" },
                    ],
                },
            ],
        },
        else: {
            elseId: getId(),
            lines: [
                {
                    lineId: getId(),
                    type: "function",
                    id: "show",
                    args: [
                        { operation: "variable", id: "var_n" },
                        { type: "string", value: "は" },
                        { operation: "variable", id: "var_i" },
                        { type: "string", value: "で割り切れます。" },
                    ],
                },
            ],
        },
    },
];

export default program;