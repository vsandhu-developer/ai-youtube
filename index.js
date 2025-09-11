import { tavily } from "@tavily/core";
import "dotenv/config";
import Groq from "groq-sdk";
import { stdin, stdout } from "node:process";
import readline from "node:readline/promises";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const rl = readline.createInterface({
  input: stdin,
  output: stdout,
});

const messages = [
  {
    role: "system",
    content:
      "You are a smart personal assitant. You need to answer user queries in a very polite way. also in a human language like try to be humours as a human to keep the conversation interesting. If user ask you about latest information you can use webSearch tool which requires a parameter called query webSearch({query}). This tool will help you find the latest information on the web.",
  },
];

async function webSearch({ query }) {
  const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });
  const response = await tvly.search(query, { maxResults: 2 });
  return response.results.map((data) => data.content).join("\n\n");
}

async function main() {
  while (true) {
    const question = await rl.question("YOU: ");

    messages.push({
      role: "user",
      content: question,
    });

    if (question === "/bye") {
      break;
    }

    while (true) {
      const completions = await groq.chat.completions.create({
        model: "openai/gpt-oss-20b",
        messages: messages,
        tools: [
          {
            type: "function",
            function: {
              name: "webSearch",
              description:
                "it search the website online & it access latest information from web",
              parameters: {
                type: "object",
                properties: {
                  query: {
                    type: "string",
                    description:
                      "user question over here like tell me about latest iphone",
                  },
                },
                required: ["query"],
              },
            },
          },
        ],
        tool_choice: "auto",
      });

      const toolCall = completions.choices[0].message.tool_calls;

      if (!toolCall || toolCall.length == 0) {
        console.log(`AI: ${completions.choices[0].message.content}`);
        break;
      }

      for (const tool of toolCall) {
        if (tool.function.name === "webSearch") {
          const toolResult = await webSearch(
            JSON.parse(tool.function.arguments)
          );
          messages.push({
            role: "tool",
            tool_call_id: tool.id,
            name: toolCall[0].function.name,
            content: toolResult,
          });
        }
      }
    }
  }
  rl.close();
}

main();
