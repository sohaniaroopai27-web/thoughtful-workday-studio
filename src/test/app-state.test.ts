import { describe, expect, it } from "vitest";
import { addToHistory, MINUTES_PER_GENERATION, type HistoryItem } from "@/lib/app-state";

const item = (id: string): HistoryItem => ({ id, tool: "email", title: id, content: "", at: 0 });

describe("app rules", () => {
  it("adds 15 minutes per generation", () => expect(MINUTES_PER_GENERATION).toBe(15));
  it("keeps only the last 5 outputs, newest first", () => {
    let list: HistoryItem[] = [];
    for (const id of ["1", "2", "3", "4", "5", "6"]) list = addToHistory(list, item(id));
    expect(list.map((i) => i.id)).toEqual(["6", "5", "4", "3", "2"]);
  });
});
