import { GoogleGenAI, Type } from "@google/genai";
import { PDFPage, DocumentAnalysis } from "../types";

const initGemini = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeDocumentPages = async (pages: PDFPage[]): Promise<DocumentAnalysis> => {
  const ai = initGemini();

  // Prepare content for Gemini
  // We will limit the text per page to avoid token limits if the PDF is massive, 
  // but for most docs, sending full text is okay with 1.5/2.5 Flash's large context.
  // We'll concatenate with page markers.
  
  let fullDocText = "";
  pages.forEach(p => {
    fullDocText += `\n--- PAGE ${p.pageNumber} START ---\n${p.text}\n--- PAGE ${p.pageNumber} END ---\n`;
  });

  const prompt = `
    You are an expert document analyst. Your task is to analyze the provided document text, which is segmented by page numbers.
    
    1. Provide a concise overall summary of the document (max 3 sentences).
    2. Identify the "Principal Pages" of the document. These are the pages that contain the most critical information, key findings, executive summaries, or crucial data points.
    3. Select between 3 to 6 principal pages.
    4. For each principal page, explain WHY it is important and give it a short title.
    5. Assign a relevance score (1-10) to each selected page.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
      {
        role: "user",
        parts: [
          { text: prompt },
          { text: fullDocText }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          principalPages: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                pageNumber: { type: Type.INTEGER },
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                reason: { type: Type.STRING },
                score: { type: Type.INTEGER },
              },
              required: ["pageNumber", "title", "summary", "reason", "score"]
            }
          }
        },
        required: ["summary", "principalPages"]
      }
    }
  });

  if (!response.text) {
    throw new Error("No response from Gemini");
  }

  try {
    const result = JSON.parse(response.text) as DocumentAnalysis;
    return result;
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Failed to parse analysis results");
  }
};