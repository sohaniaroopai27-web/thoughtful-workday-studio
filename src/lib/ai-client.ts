export type ChatMessage = { role: "user" | "assistant"; content: string };
export type Tool = "email" | "meeting" | "planner" | "research" | "chat" | "refine";

export async function streamAI(
  tool: Tool,
  messages: ChatMessage[],
  onText: (full: string) => void,
  signal?: AbortSignal,
  persona = "Manager",
): Promise<string> {
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tool, messages, persona }),
    ...(signal ? { signal } : {}),
  });
  if (!res.ok || !res.body) {
    if (res.status === 429) throw new Error("Too many requests. Please wait a moment and try again.");
    if (res.status === 402) throw new Error("AI credits have run out. Please top up to continue.");
    throw new Error("The AI service is unavailable right now. Please try again.");
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let full = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    full += decoder.decode(value, { stream: true });
    onText(full);
  }
  return full;
}
