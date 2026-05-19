export type DiffType =
  | "added"
  | "removed"
  | "unchanged";

export type DiffToken = {
  token: string;
  type: DiffType;
};