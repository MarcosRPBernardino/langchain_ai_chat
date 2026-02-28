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

const prompt = `
  Consider that you are a teacher of science computing and Senior software engineer, so teach me using didactic and simple language.

  Change the code below to Typescript:
  
    import pandas as pd  
    
    def comparar_colunas_dataframes(df1, df2, coluna):
    set_df1 = set(df1[coluna]) 
    set_df2 = set(df2[coluna]) 
    unicos_df1 = set_df1 - set_df2 
    unicos_df2 = set_df2 - set_df1 
    comuns = set_df1 & set_df2 

    return { 'unicos_df1': unicos_df1, 'unicos_df2': unicos_df2, 'comuns': comuns} 

Explain me the code in didactic and simple language.
`;
const response = await model.invoke(prompt);
console.log(response.content);