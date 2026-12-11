// src/branch-flags.js의 타입 (값은 그 파일이 원본).
export declare const initialState: {
  day: number; cvs: number; cr: number; delegation: number; humanity: number;
  trust: Record<string, number>;
  noa_restore: number; noa_state: string; eden_life: number; rec_followed: number; rec_offered: number; freeze_days: number;
  truth: boolean[]; truth_last: boolean;
  flags: Record<string, boolean | number | string> & { can_walk: boolean };
};
export declare const ALLY: number;
export declare const HUMANITY_HIGH: number;
export declare const HUMANITY_MID: number;
export declare function grade(cvs: number): string;
