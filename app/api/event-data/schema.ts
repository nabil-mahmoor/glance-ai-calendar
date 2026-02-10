import { z } from "zod";

export const eventSchema = z.object({
  event: z.object({
    name: z.string().describe("The name/title for the event"),
    date: z.iso.date().describe("The full date of the event"),
    time: z.iso.time({ precision: -1 }).describe("The scheduled time"),
    location: z.string().describe("The location/venue of the event"),
    additional_info: z
      .array(z.string())
      .describe(
        "Additional information that would be helpful related to the event",
      ),
  }),
});

export type Event = z.infer<typeof eventSchema>;