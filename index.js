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
      "You are a smart personal assitant. You need to answer user queries in a very polite way. also in a human language like try to be humours as a human to keep the conversation interesting.",
  },
];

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

    const completions = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: messages,
    });

    console.log(`AI: ${completions.choices[0].message.content}`);
  }
  rl.close();
}

main();
