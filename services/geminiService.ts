
import { GoogleGenAI, Type } from "@google/genai";
import { WaterSDIInputs, WaterSDIResults, InsightResponse } from "../types";

export const getWaterInsights = async (
  inputs: WaterSDIInputs,
  results: WaterSDIResults
): Promise<InsightResponse> => {
  // Use direct process.env.API_KEY as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Actúa como ingeniero químico senior experto en desalinización y sistemas de filtración por membranas. 
  Se realizó una prueba de Silt Density Index (SDI) en una planta desaladora:
  - Tiempo inicial (t0): ${inputs.tInitial}s
  - Tiempo final (tf): ${inputs.tFinal}s
  - Duración de prueba (T): ${inputs.tTotal}min
  - Resultado SDI: ${results.sdiValue.toFixed(2)}
  - Porcentaje de Taponamiento: ${results.pluggingPercent.toFixed(1)}%
  
  Proporciona:
  1. Un resumen ejecutivo del estado del agua de alimentación.
  2. Tres consejos técnicos específicos de pre-tratamiento (coagulación, floculación, ultrafiltración, etc.).
  3. Una breve nota sobre el riesgo de ensuciamiento coloidal para las membranas de ósmosis inversa.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            advice: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            technicalContext: { type: Type.STRING }
          },
          required: ["summary", "advice", "technicalContext"]
        }
      }
    });

    // Use .text property directly and trim whitespace
    const jsonStr = response.text || '{}';
    return JSON.parse(jsonStr.trim()) as InsightResponse;
  } catch (error) {
    console.error("Error fetching Water SDI insights:", error);
    return {
      summary: "Evaluación basada en parámetros estándar de la industria.",
      advice: [
        "Verifique la presión de operación constante a 30 psi durante la prueba.",
        "Considere el uso de filtros de cartucho de mayor eficiencia.",
        "Monitoree la turbidez junto con el SDI para un diagnóstico completo."
      ],
      technicalContext: "Un SDI > 5 indica un alto potencial de ensuciamiento que puede dañar irreversiblemente las membranas."
    };
  }
};
