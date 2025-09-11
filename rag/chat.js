import Groq from "groq-sdk";
import { stdin, stdout } from "node:process";
import readline from "node:readline/promises";
import { vectorStore } from "./prepare.js";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const rl = readline.createInterface({
  input: stdin,
  output: stdout,
});

export async function chat() {
  while (true) {
    const question = await rl.question("YOU: ");

    if (question === "/bye") {
      break;
    }
    const releventChunks = await vectorStore.similaritySearch(question, 3);

    const context = releventChunks
      .map((chunk) => chunk.pageContent)
      .join("\n\n");

    const system_prompt =
      "You are a smart assistant for question-answering tasks. Use the following piece of information of retrieved context to answer the questions. If you don't know the answer, say I don't know";

    const userQuery = `Question: ${question}
        Relevent context: ${context}
        Answer: 
    `;

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: system_prompt,
        },
        {
          role: "user",
          content: userQuery,
        },
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.8,
    });
    console.log(completion.choices[0]?.message?.content || "");
  }
  rl.close();
}
