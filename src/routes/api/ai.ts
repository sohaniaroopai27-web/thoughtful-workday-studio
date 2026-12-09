import { createFileRoute } from "@tanstack/react-router";
import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { z } from "zod";
import { PERSONA_GUIDANCE, SYSTEM_PROMPTS } from "@/lib/prompts";

const Body = z.object({
  tool: z.enum(["email", "meeting", "planner", "research", "chat", "refine"]),
  persona: z.enum(["Manager", "Analyst", "Consultant", "Operations"]).default("Manager"),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(40000) }))
    .min(1)
    .max(60),
});

export const Route = createFileRoute("/api/ai")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return new Response("Invalid request", { status: 400 });
        const { tool, messages, persona } = parsed.data;
        let stream;
        try {
          stream = await streamResponse({
            model: "openai/gpt-6.1-sol",
            instructions: `${SYSTEM_PROMPTS[tool]}\nPERSONA: ${PERSONA_GUIDANCE[persona] ?? ""}`,
            input: messages.map((m) => ({ role: m.role, content: m.content })),
          });
        } catch (e) {
          console.error("AI gateway error", e);
          const status = e instanceof GatewayError && e.httpStatus === 429 ? 429 : e instanceof GatewayError && e.httpStatus === 402 ? 402 : 500;
          return new Response("The AI service is unavailable right now.", { status });
        }
        const encoder = new TextEncoder();
        const body = new ReadableStream<Uint8Array>({
          async start(controller) {
            try {
              for await (const ev of stream) {
                if (ev.type === "response.output_text.delta") controller.enqueue(encoder.encode(ev.delta));
              }
            } catch (e) {
              console.error("AI stream error", e);
              controller.enqueue(encoder.encode("\n\n_The response was interrupted. Please try again._"));
            }
            controller.close();
          },
        });
        return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
      },
    },
  },
});
