export type Project = {
  id: string;
  name: string;
  start: string;
  end: string;
  color: string;
};

export const PROJECT_COLORS = [
  "#B8432F",
  "#2F6B4F",
  "#2C4C7C",
  "#C47B2B",
  "#6B4C7A",
  "#3E6B73",
] as const;
