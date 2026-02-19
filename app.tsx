import { initChatModel } from "langchain";
import dotenv from "dotenv";

dotenv.config();


const openaiApiKey = process.env.OPENAI_API_KEY;

if (!openaiApiKey) {
  throw new Error(
    "Missing credentials. Set OPENAI_API_KEY in your .env (or set API_KEY and it will be mapped)."
  );
}

const model = await initChatModel("gpt-4.1");

const prompt = "What is the capital of Ireland?";
const response = await model.invoke(prompt);
console.log(response.content);