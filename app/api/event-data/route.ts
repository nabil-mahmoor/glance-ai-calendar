import { mistral } from "@ai-sdk/mistral";
import { Output, streamText } from "ai";
import { eventSchema } from "./schema";

export async function POST(req: Request) {
  try {
    const { data, image } = await req.json();

    const modelName = image ? "pixtral-12b-2409" : "mistral-medium-2508";

    const result = streamText({
      model: mistral(modelName),
      output: Output.object({
        schema: eventSchema,
      }),
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Today is ${new Date().toLocaleDateString()}. Extract details from this text: ${data || "Please analyze the attached image."}`,
            },
            ...(image ? [{ type: "image" as const, image }] : []),
          ],
        },
      ],
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error("Error parsing event: ", error);
    return new Response("Failed to parse event", { status: 500 });
  }
}