import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic();
const MODEL = "claude-sonnet-4-6";

// --- Tool definitions (same shape as your Python tools) ---
const tools: Anthropic.Tool[] = [
    {
        name: "get_metric",
        description:
          "Look up one or more operational metrics for a given time window. Use for any question about KPIs, performance, summaries, or numbers.",
        input_schema: {
          type: "object",
          properties: {
            metrics: {
              type: "array",
              items: {
                type: "string",
                enum: ["orders", "aov", "cancellation_rate", "delivery_time"],
              },
              description: "List of metrics to retrieve. Use multiple for summary-style questions.",
            },
            window: {
              type: "string",
              enum: ["today", "yesterday", "this_week", "last_week", "this_month"],
              description: "Time window for the metrics.",
            },
          },
          required: ["metrics", "window"],
        },
    },
  {
    name: "schedule_meeting",
    description:
      "Schedule a meeting with a team member. Use when the user wants to set up, book, or arrange a meeting, 1:1, or call.",
    input_schema: {
      type: "object",
      properties: {
        person: { type: "string", description: "Name of the person to meet with." },
        day: {
          type: "string",
          description: "Day of the meeting (e.g. 'Friday', 'tomorrow', '2026-05-10').",
        },
        purpose: {
          type: "string",
          description: "Brief purpose of the meeting. Default to '1:1' if not specified.",
        },
      },
      required: ["person", "day", "purpose"],
    },
  },
  {
    name: "lookup_rider",
    description:
      "Look up performance data for a specific rider by their ID. Use when the user mentions a specific rider ID.",
    input_schema: {
      type: "object",
      properties: {
        rider_id: { type: "string", description: "The rider's ID number, as a string." },
      },
      required: ["rider_id"],
    },
  },
  {
    name: "lookup_complaints",
    description:
      "Look up customer complaints for a given period, optionally filtered by a specific rider.",
    input_schema: {
      type: "object",
      properties: {
        period: {
          type: "string",
          enum: ["today", "yesterday", "this_week", "last_week", "this_month"],
          description: "Time window for complaints.",
        },
        rider_id: {
          type: "string",
          description:
            "Optional. If provided, returns complaints only for this rider.",
        },
      },
      required: ["period"],
    },
  },
];

// --- Mock implementations ---
function getMetric(metrics: string[], window: string) {
    const fakeData: Record<string, number> = {
      "orders|today": 287,
      "orders|this_week": 2104,
      "aov|this_week": 39.8,
      "cancellation_rate|this_week": 6.2,
      "delivery_time|this_week": 22.4,
      "aov|today": 41.5,
      "orders|yesterday": 999,
    };
    
    const results: Record<string, any> = {};
    for (const metric of metrics) {
      results[metric] = fakeData[`${metric}|${window}`] ?? "no data";
    }
    return { results, window };
}

function scheduleMeeting(person: string, day: string, purpose: string) {
  return { status: "scheduled", person, day, purpose };
}

function lookupRider(rider_id: string) {
  return {
    rider_id,
    completed_orders_30d: 412,
    avg_rating: 4.7,
    on_time_pct: 94.2,
  };
}

function lookupComplaints(period: string, rider_id?: string) {
  if (rider_id) return { period, rider_id, complaints_count: 3 };
  return { period, complaints_count: 47 };
}

const toolFunctions: Record<string, (args: any) => any> = {
    get_metric: (args) => getMetric(args.metrics, args.window),
  schedule_meeting: (args) =>
    scheduleMeeting(args.person, args.day, args.purpose),
  lookup_rider: (args) => lookupRider(args.rider_id),
  lookup_complaints: (args) => lookupComplaints(args.period, args.rider_id),
};

const SYSTEM_PROMPT = `You are an operations copilot for a q-commerce dark store manager.
Use the provided tools to help with metrics, rider lookups, complaints, and scheduling.
When a user asks something outside that scope, politely redirect them.
Never invent metric values; if a tool returns "no data", say so clearly.`;

// --- The endpoint ---
export async function POST(req: NextRequest) {
  try {
    const { userInput } = await req.json();

    if (!userInput || typeof userInput !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid userInput" },
        { status: 400 }
      );
    }

    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      tools: tools,
      messages: [{ role: "user", content: userInput }],
    });

    // Two-pass scan: tool_use takes priority over text (lesson from Day 2)
    let toolUseBlock: any = null;
    let textBlock: any = null;
    for (const block of response.content) {
      if (block.type === "tool_use") toolUseBlock = block;
      else if (block.type === "text") textBlock = block;
    }

    if (toolUseBlock) {
      const fn = toolFunctions[toolUseBlock.name];
      const result = fn(toolUseBlock.input);
      return NextResponse.json({
        kind: "tool_call",
        toolName: toolUseBlock.name,
        toolArgs: toolUseBlock.input,
        toolResult: result,
        chatter: textBlock?.text ?? null,
        usage: response.usage,
      });
    }

    if (textBlock) {
      return NextResponse.json({
        kind: "text",
        text: textBlock.text,
        usage: response.usage,
      });
    }

    return NextResponse.json({ kind: "empty" });
  } catch (err: any) {
    console.error("Dispatch error:", err);
    return NextResponse.json(
      { error: err.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}