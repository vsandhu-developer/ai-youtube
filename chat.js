import { tavily } from "@tavily/core";
import "dotenv/config";
import Groq from "groq-sdk";
import { stdin, stdout } from "node:process";
import readline from "node:readline/promises";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });

const rl = readline.createInterface({
  input: stdin,
  output: stdout,
});

const messages = [
  {
    role: "system",
    content:
      "You are a smart personal assistant. You have to answer the user questions in a very polite way also keep human humour to be more relevent to humans talk. Also you have access to the webSearch tool which accept a parameter query webSearch({query}). You can use this tool to access the latest from internet",
  },
];

async function webSearch({ query }) {
  const response = await tvly.search(query, { maxResults: 2 });
  return response.results.map((data) => data.content).join("\n\n");
}

async function main() {
  while (true) {
    const question = await rl.question("YOU: ");

    if (question === "/bye") {
      break;
    }

    messages.push({
      role: "user",
      content: question,
    });

    while (true) {
      const completions = await groq.chat.completions.create({
        model: "openai/gpt-oss-20b",
        messages: messages,
        tools: [
          {
            type: "function",
            function: {
              name: "webSearch",
              description: "Access the latest information from internet",
              parameters: {
                type: "object",
                properties: {
                  query: {
                    type: "string",
                    description: "Query for the information required",
                  },
                },
                required: ["query"],
              },
            },
          },
        ],
        tool_choice: "auto",
      });

      const toolCalls = completions.choices[0].message.tool_calls;

      if (!toolCalls) {
        console.log(`AI: ${completions.choices[0].message.content}`);
        break;
      }

      for (const tool of toolCalls) {
        const functionName = tool.function.name;
        const functionArguments = tool.function.arguments;

        if (functionName === "webSearch") {
          const toolResult = await webSearch(JSON.parse(functionArguments));

          messages.push({
            role: "tool",
            content: toolResult,
            tool_call_id: tool.id,
            name: tool.function.name,
          });
        }
      }
    }
  }
  rl.close();
}

main();
