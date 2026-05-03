import { GoogleGenAI, Type } from "@google/genai";
import { DecisionContext, AnalysisResult, AnalysisType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeDecision(
  context: DecisionContext,
  type: AnalysisType
): Promise<AnalysisResult> {
  const valuesString = context.values
    .map((v) => `${v.name} (Importance: ${v.importance}/10)`)
    .join(", ");

  const systemInstruction = `You are "The Tiebreaker", a professional decision analysis expert. 
  Your goal is to help users make better decisions by providing structured analysis.
  Always take into account the user's personal values: ${valuesString}.
  
  Provide the analysis in a strictly formatted JSON structure.`;

  const prompt = `Decision to make: ${context.problem}
  Options being considered: ${context.options.join(", ")}
  
  Requested Analysis Type: ${type}
  
  Please provide a comprehensive analysis. Include a summary at the end that weights the options based on the user's values.`;

  const responseSchema: any = {
    type: Type.OBJECT,
    properties: {
      summary: { type: Type.STRING, description: "A high-level summary and recommendation." },
    },
    required: ["summary"],
  };

  if (type === 'pros-cons') {
    responseSchema.properties.prosCons = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          option: { type: Type.STRING },
          pros: { type: Type.ARRAY, items: { type: Type.STRING } },
          cons: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["option", "pros", "cons"],
      }
    };
    responseSchema.required.push("prosCons");
  } else if (type === 'swot') {
    responseSchema.properties.swot = {
      type: Type.OBJECT,
      properties: {
        strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
        opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
        threats: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["strengths", "weaknesses", "opportunities", "threats"],
    };
    responseSchema.required.push("swot");
  } else if (type === 'comparison') {
    responseSchema.properties.comparisonTable = {
      type: Type.OBJECT,
      properties: {
        criteria: { type: Type.ARRAY, items: { type: Type.STRING } },
        rows: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              option: { type: Type.STRING },
              values: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["option", "values"],
          },
        },
      },
      required: ["criteria", "rows"],
    };
    responseSchema.required.push("comparisonTable");
  }

  const result = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: responseSchema,
    },
  });

  try {
    return JSON.parse(result.text || "{}");
  } catch (e) {
    console.error("Failed to parse AI response:", e);
    throw new Error("Invalid analysis generated. Please try again.");
  }
}
