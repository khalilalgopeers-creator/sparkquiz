import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface Question {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  funFact: string;
}

export async function generateQuestions(topic: string, difficulty: string = "Medium", count: number = 5): Promise<Question[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `Generate a multiple-choice quiz about ${topic} suitable for an educational game. The difficulty level must be ${difficulty}. Provide ${count} questions. Make them engaging and educational. Include a fun fact for each question to be shown after answering.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING, description: "The quiz question." },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of 4 possible answers."
              },
              correctAnswerIndex: {
                type: Type.INTEGER,
                description: "The index (0-3) of the correct answer in the options array."
              },
              funFact: {
                type: Type.STRING,
                description: "A short, interesting fun fact related to the correct answer to educate the player."
              }
            },
            required: ["question", "options", "correctAnswerIndex", "funFact"]
          }
        }
      }
    });

    const jsonStr = response.text?.trim() || "[]";
    const questions: Question[] = JSON.parse(jsonStr);
    
    // Ensure we have exactly 4 options per question for uniform UI
    return questions.map(q => ({
      ...q,
      options: q.options.length === 4 ? q.options : [...q.options, "None of the above", "All of the above", "A and B"].slice(0, 4)
    }));
  } catch (error) {
    console.error("Error generating questions:", error);
    // Fallback questions in case of API failure
    return Array(count).fill({}).map((_, i) => ({
      question: `Fallback question ${i + 1} about ${topic}?`,
      options: ["Option A", "Option B", "Option C", "Option D"],
      correctAnswerIndex: 0,
      funFact: "This is a placeholder fact because the AI request failed."
    }));
  }
}

export async function reviewUserQuestion(question: string, options: string[], correctIdx: number, category: string, funFact: string): Promise<{ approved: boolean; feedback: string }> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `You are an AI moderator for an educational quiz app. Review this user-submitted question for accuracy, appropriateness, and educational value.
Category: ${category}
Question: ${question}
Options: ${options.join(', ')}
Correct Answer Index: ${correctIdx} (0-indexed, meaning the correct answer is "${options[correctIdx]}")
Fun Fact: ${funFact}

Rules:
1. The question must be factual and objectively correct.
2. The provided correct answer MUST actually be the correct answer among options.
3. It must not contain offensive, inappropriate, or non-educational content.
4. The fun fact should be accurate and related to the answer.
If it passes, set approved to true. If it fails, set approved to false and explain why in feedback. Provide short feedback either way.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            approved: { type: Type.BOOLEAN, description: "Whether the question passes moderation." },
            feedback: { type: Type.STRING, description: "Feedback or reason for rejection." }
          },
          required: ["approved", "feedback"]
        }
      }
    });
    return JSON.parse(response.text?.trim() || '{"approved":false,"feedback":"Unknown error parsing AI response."}');
  } catch (error) {
    console.error("Moderation Error:", error);
    return { approved: false, feedback: "AI Moderation failed to process the request." };
  }
}
