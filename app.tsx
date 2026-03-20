import { initChatModel } from "langchain";
import dotenv from "dotenv";

dotenv.config();


const openaiApiKey = process.env.OPENAI_API_KEY;

if (!openaiApiKey) {
  throw new Error(
    "Missing credentials. Set OPENAI_API_KEY in your .env (or set API_KEY and it will be mapped)."
  );
}

const model = await initChatModel("gpt-5.2", { temperature: 1, timeout: 120_000, maxTokens: 500, maxRetries: 3 });

const prompt = ` Who is the President of Ireland today?`;
const response = await model.invoke(prompt);
console.log(response.content);