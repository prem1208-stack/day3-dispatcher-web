"use client";

import { useState } from "react";

type DispatchResponse =
  | {
      kind: "tool_call";
      toolName: string;
      toolArgs: Record<string, any>;
      toolResult: any;
      chatter: string | null;
      usage: { input_tokens: number; output_tokens: number };
    }
  | {
      kind: "text";
      text: string;
      usage: { input_tokens: number; output_tokens: number };
    }
  | { kind: "empty" }
  | { error: string };

export default function Home() {
  const [input, setInput] = useState("");
  const [response, setResponse] = useState<DispatchResponse | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!input.trim()) return;
    setLoading(true);
    setResponse(null);
    try {
      const res = await fetch("/api/dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userInput: input }),
      });
      const data = await res.json();
      setResponse(data);
    } catch (err: any) {
      setResponse({ error: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Ops Copilot
        </h1>
        <p className="text-gray-600 mb-6">
          Ask about metrics, riders, complaints, or schedule meetings. Claude picks the right tool.
        </p>

        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <textarea
            className="w-full border border-gray-300 rounded-md p-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={3}
            placeholder="e.g. What was our cancellation rate this week?"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSubmit();
            }}
          />
          <div className="flex justify-between items-center mt-3">
            <span className="text-xs text-gray-400">Cmd+Enter to send</span>
            <button
              onClick={handleSubmit}
              disabled={loading || !input.trim()}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {loading ? "Thinking..." : "Send"}
            </button>
          </div>
        </div>

        {response && (
          <div className="bg-white rounded-lg shadow-sm p-4">
            {"error" in response ? (
              <div className="text-red-600">Error: {response.error}</div>
            ) : response.kind === "tool_call" ? (
              <>
                <div className="text-sm text-gray-500 mb-2">
                  Claude chose tool:{" "}
                  <span className="font-mono text-blue-700">
                    {response.toolName}
                  </span>
                </div>
                {response.chatter && (
                  <div className="italic text-gray-500 mb-3 text-sm">
                    "{response.chatter}"
                  </div>
                )}
                <div className="text-xs text-gray-500 mb-1">Arguments:</div>
                <pre className="bg-gray-100 rounded p-2 text-xs overflow-x-auto mb-3">
                  {JSON.stringify(response.toolArgs, null, 2)}
                </pre>
                <div className="text-xs text-gray-500 mb-1">Result:</div>
                <pre className="bg-gray-100 rounded p-2 text-xs overflow-x-auto">
                  {JSON.stringify(response.toolResult, null, 2)}
                </pre>
                <div className="text-xs text-gray-400 mt-3">
                  {response.usage.input_tokens} in /{" "}
                  {response.usage.output_tokens} out tokens
                </div>
              </>
            ) : response.kind === "text" ? (
              <>
                <div className="text-gray-800 whitespace-pre-wrap">
                  {response.text}
                </div>
                <div className="text-xs text-gray-400 mt-3">
                  {response.usage.input_tokens} in /{" "}
                  {response.usage.output_tokens} out tokens
                </div>
              </>
            ) : (
              <div className="text-gray-500">No response.</div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}