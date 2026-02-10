import { mistral } from "@ai-sdk/mistral";
import { Output, streamText } from "ai";
import { eventSchema } from "./schema";

export async function POST(req: Request) {
  try {
    const { data } = await req.json();

    const result = streamText({
      model: mistral("mistral-medium-2508"),
      output: Output.object({
        schema: eventSchema,
      }),
      prompt: `Today is ${new Date().toLocaleDateString()}. Extract details from this text: ${data}`,
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error("Error parsing event: ", error);
    return new Response("Failed to parse event", { status: 500 });
  }
}