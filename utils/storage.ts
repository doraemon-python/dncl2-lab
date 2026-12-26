import { DNCL2Program } from "@/types/program";
import defaultPrimeProgram from "@/const/program";
import generateRandomId from "@/functions/generateRandomId";
import { createLineId, cloneProgram } from "@/functions/programMutator";

export type SavedProgram = {
    id: string;
    title: string;
    program: DNCL2Program;
    updatedAt: number;
};

const PROGRAMS_KEY = "dncl2_lab_programs_v2";
const SOLVED_KEY = "dncl2_lab_solved_questions_v2";

const buildDefaultPrograms = (): SavedProgram[] => {
    const now = Date.now();

    // 大学入試センター「共通テスト用プログラム表記の例示」p.19 の二分探索アルゴリズム
    const binarySearchProgram: DNCL2Program = [
        { lineId: createLineId(), type: "assign-variable", target: { id: "bs_data", name: "Data" }, value: { type: "array", value: "3, 18, 29, 33, 48, 52, 62, 77, 89, 97" } },
        { lineId: createLineId(), type: "assign-variable", target: { id: "bs_kazu", name: "kazu" }, value: { operation: "function", id: "len", arg: { operation: "variable", id: "bs_data" } } },
        { lineId: createLineId(), type: "function", id: "show", args: [{ type: "string", value: "0～99の数字を入力してください" }] },
        { lineId: createLineId(), type: "assign-variable", target: { id: "bs_atai", name: "atai" }, value: { type: "input", prompt: "0～99の数字を入力してください（例: 52）" } },
        {
            lineId: createLineId(),
            type: "multi-assign",
            assignments: [
                { target: { id: "bs_hidari", name: "hidari" }, value: { type: "number", value: "0" } },
                {
                    target: { id: "bs_migi", name: "migi" },
                    value: {
                        operation: "subtract",
                        values: [{ operation: "variable", id: "bs_kazu" }, { type: "number", value: "1" }],
                    },
                },
            ],
        },
        { lineId: createLineId(), type: "assign-variable", target: { id: "bs_owari", name: "owari" }, value: { type: "number", value: "0" } },
        {
            lineId: createLineId(),
            type: "while",
            condition: {
                operation: "and",
                values: [
                    {
                        operation: "smaller-equal",
                        values: [{ operation: "variable", id: "bs_hidari" }, { operation: "variable", id: "bs_migi" }],
                    },
                    {
                        operation: "equal",
                        values: [{ operation: "variable", id: "bs_owari" }, { type: "number", value: "0" }],
                    },
                ],
            },
            lines: [
                {
                    lineId: createLineId(),
                    type: "assign-variable",
                    target: { id: "bs_aida", name: "aida" },
                    value: {
                        operation: "int-divide",
                        values: [
                            {
                                operation: "add",
                                values: [{ operation: "variable", id: "bs_hidari" }, { operation: "variable", id: "bs_migi" }],
                            },
                            { type: "number", value: "2" },
                        ],
                    },
                },
                {
                    type: "branch",
                    if: {
                        ifId: createLineId(),
                        condition: {
                            operation: "equal",
                            values: [
                                { operation: "array-access", id: "bs_data", indices: [{ operation: "variable", id: "bs_aida" }] },
                                { operation: "variable", id: "bs_atai" },
                            ],
                        },
                        lines: [
                            {
                                lineId: createLineId(),
                                type: "function",
                                id: "show",
                                args: [
                                    { operation: "variable", id: "bs_atai" },
                                    { type: "string", value: "は" },
                                    { operation: "variable", id: "bs_aida" },
                                    { type: "string", value: "番目にありました" },
                                ],
                            },
                            { lineId: createLineId(), type: "reassign-variable", target: { id: "bs_owari" }, value: { type: "number", value: "1" } },
                        ],
                    },
                    elif: [
                        {
                            elifId: createLineId(),
                            condition: {
                                operation: "smaller",
                                values: [
                                    { operation: "array-access", id: "bs_data", indices: [{ operation: "variable", id: "bs_aida" }] },
                                    { operation: "variable", id: "bs_atai" },
                                ],
                            },
                            lines: [
                                {
                                    lineId: createLineId(),
                                    type: "reassign-variable",
                                    target: { id: "bs_hidari" },
                                    value: {
                                        operation: "add",
                                        values: [{ operation: "variable", id: "bs_aida" }, { type: "number", value: "1" }],
                                    },
                                },
                            ],
                        },
                    ],
                    else: {
                        elseId: createLineId(),
                        lines: [
                            {
                                lineId: createLineId(),
                                type: "reassign-variable",
                                target: { id: "bs_migi" },
                                value: {
                                    operation: "subtract",
                                    values: [{ operation: "variable", id: "bs_aida" }, { type: "number", value: "1" }],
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
                ifId: createLineId(),
                condition: {
                    operation: "equal",
                    values: [{ operation: "variable", id: "bs_owari" }, { type: "number", value: "0" }],
                },
                lines: [
                    {
                        lineId: createLineId(),
                        type: "function",
                        id: "show",
                        args: [
                            { operation: "variable", id: "bs_atai" },
                            { type: "string", value: "は見つかりませんでした" },
                        ],
                    },
                ],
            },
        },
    ];

    const arraySumProgram: DNCL2Program = [
        { lineId: createLineId(), type: "assign-variable", target: { id: "as_data", name: "Data" }, value: { type: "array", value: "10, 20, 30, 40, 50, 60" } },
        { lineId: createLineId(), type: "assign-variable", target: { id: "as_goukei", name: "goukei" }, value: { type: "number", value: "0" } },
        {
            lineId: createLineId(),
            type: "for",
            variable: { id: "as_i", name: "i" },
            start: { type: "number", value: "0" },
            end: {
                operation: "subtract",
                values: [
                    { operation: "function", id: "len", arg: { operation: "variable", id: "as_data" } },
                    { type: "number", value: "1" },
                ],
            },
            step: { type: "number", value: "1" },
            direction: "up",
            lines: [
                {
                    lineId: createLineId(),
                    type: "reassign-variable",
                    target: { id: "as_goukei" },
                    value: {
                        operation: "add",
                        values: [
                            { operation: "variable", id: "as_goukei" },
                            { operation: "array-access", id: "as_data", indices: [{ operation: "variable", id: "as_i" }] },
                        ],
                    },
                },
            ],
        },
        {
            lineId: createLineId(),
            type: "function",
            id: "show",
            args: [
                { type: "string", value: "合計は" },
                { operation: "variable", id: "as_goukei" },
                { type: "string", value: "です" },
            ],
        },
    ];

    const diceProgram: DNCL2Program = [
        { lineId: createLineId(), type: "comment", text: "サイコロを振って1〜6の目を出す" },
        {
            lineId: createLineId(),
            type: "assign-variable",
            target: { id: "dc_me", name: "saikoro" },
            value: {
                operation: "add",
                values: [
                    {
                        operation: "function",
                        id: "int",
                        arg: {
                            operation: "multiply",
                            values: [
                                { operation: "function", id: "random" },
                                { type: "number", value: "6" },
                            ],
                        },
                    },
                    { type: "number", value: "1" },
                ],
            },
        },
        {
            lineId: createLineId(),
            type: "function",
            id: "show",
            args: [
                { type: "string", value: "出た目は" },
                { operation: "variable", id: "dc_me" },
                { type: "string", value: "です" },
            ],
        },
    ];

    return [
        {
            id: "sample-binary-search",
            title: "二分探索（公式例）",
            program: binarySearchProgram,
            updatedAt: now,
        },
        {
            id: "sample-prime",
            title: "素数の判定",
            program: cloneProgram(defaultPrimeProgram),
            updatedAt: now - 1000,
        },
        {
            id: "sample-array-sum",
            title: "配列の合計",
            program: arraySumProgram,
            updatedAt: now - 2000,
        },
        {
            id: "sample-dice",
            title: "サイコロ（乱数）",
            program: diceProgram,
            updatedAt: now - 3000,
        },
    ];
};

const isBrowser = () => typeof window !== "undefined";

export const getSavedPrograms = (): SavedProgram[] => {
    if (!isBrowser()) return [];
    try {
        const raw = window.localStorage.getItem(PROGRAMS_KEY);
        if (!raw) {
            const defaults = buildDefaultPrograms();
            window.localStorage.setItem(PROGRAMS_KEY, JSON.stringify(defaults));
            return defaults;
        }
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed;
    } catch {
        return [];
    }
};

export const getSavedProgramById = (id: string): SavedProgram | undefined => {
    return getSavedPrograms().find((p) => p.id === id);
};

export const saveProgram = (entry: Omit<SavedProgram, "updatedAt">): SavedProgram => {
    const programs = getSavedPrograms();
    const updated: SavedProgram = {
        ...entry,
        program: cloneProgram(entry.program),
        updatedAt: Date.now(),
    };
    const index = programs.findIndex((p) => p.id === entry.id);
    if (index >= 0) {
        programs[index] = updated;
    } else {
        programs.unshift(updated);
    }
    if (isBrowser()) {
        window.localStorage.setItem(PROGRAMS_KEY, JSON.stringify(programs));
    }
    return updated;
};

export const createProgramId = () => "prog_" + generateRandomId(10);

export const createStarterProgram = (): DNCL2Program => [
    {
        lineId: createLineId(),
        type: "function",
        id: "show",
        args: [{ type: "string", value: "こんにちは" }],
    },
];

export const getSolvedQuestionIds = (): string[] => {
    if (!isBrowser()) return [];
    try {
        const raw = window.localStorage.getItem(SOLVED_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};

export const markQuestionSolved = (questionId: string): string[] => {
    const solved = new Set(getSolvedQuestionIds());
    solved.add(questionId);
    const list = Array.from(solved);
    if (isBrowser()) {
        window.localStorage.setItem(SOLVED_KEY, JSON.stringify(list));
    }
    return list;
};
