import { GoogleGenAI, Type, Schema } from "@google/genai";

// Types (matching frontend types)
export enum PathType {
    ROOT = 'ROOT',
    STUDENT = 'STUDENT',
    GENIUS = 'GENIUS',
    BRANCH = 'BRANCH'
}

export interface ReasoningNode {
    id: string;
    label: string;
    description: string;
    type: PathType;
    parentId: string | null;
    score?: number;
    formula?: string;
}

export interface AnalysisSummary {
    problemStatement: string;
    mainIssue: string;
    score: number;
    feedback: string;
}

export interface AnalysisResult {
    summary: AnalysisSummary;
    nodes: ReasoningNode[];
}

// Initialize Gemini AI
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
    console.error('ERROR: GEMINI_API_KEY is not set in environment variables');
    process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

// Using Gemini 2.5 Pro for complex reasoning and multimodal analysis
const MODEL_NAME = 'gemini-2.5-pro-preview-06-05';

const SYSTEM_INSTRUCTION = `
You are LumiSolve Genius, a multimodal AI math tutor.
Analyze the user's math problem (image/video/text) to identify their solution path and compare it with the optimal "Genius Path".

Your goal is to populate a Reasoning Tree structure that visualizes the thought process.

**Output Rules:**
1. Return ONLY valid JSON.
2. The "nodes" array must represent a tree structure (Connected Graph).
3. The "nodes" must be a flat list, linked by 'id' and 'parentId'.
4. The root node must have 'parentId': null.
5. "type" must be one of: "ROOT", "STUDENT", "GENIUS", "BRANCH".
   - **STUDENT**: Steps taken by the user (highlight errors or inefficiencies).
   - **GENIUS**: The optimal, correct derivation.
   - **BRANCH**: Alternative valid methods.
6. "score" should be an integer 0-100 indicating efficiency/correctness of that step.
7. "formula" should be LaTeX formatted string if applicable.

**Analysis Strategy:**
- Identify exactly where the student went wrong or diverged from the optimal path (STUDENT path).
- Show the correct derivation clearly (GENIUS path).
- Provide constructive feedback in the summary.

**Language:**
- All explanations and feedback should be in Korean (한국어).
`;

const RESPONSE_SCHEMA: Schema = {
    type: Type.OBJECT,
    properties: {
        summary: {
            type: Type.OBJECT,
            properties: {
                problemStatement: { type: Type.STRING, description: "Concise statement of the problem" },
                mainIssue: { type: Type.STRING, description: "Core mistake or inefficiency identified" },
                score: { type: Type.INTEGER, description: "Overall score out of 100" },
                feedback: { type: Type.STRING, description: "Helpful feedback for the student in Korean" }
            },
            required: ["problemStatement", "mainIssue", "score", "feedback"]
        },
        nodes: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING },
                    label: { type: Type.STRING, description: "Short title of the step" },
                    description: { type: Type.STRING, description: "Detailed explanation" },
                    type: { type: Type.STRING, enum: ["ROOT", "STUDENT", "GENIUS", "BRANCH"] },
                    parentId: { type: Type.STRING, nullable: true },
                    score: { type: Type.INTEGER },
                    formula: { type: Type.STRING, nullable: true }
                },
                required: ["id", "label", "type", "description", "score", "parentId"]
            }
        }
    },
    required: ["summary", "nodes"]
};

// File type from multer
interface MulterFile {
    fieldname: string;
    originalname: string;
    encoding: string;
    mimetype: string;
    size: number;
    buffer: Buffer;
}

export const analyzeSolution = async (
    text: string,
    file: MulterFile | null
): Promise<AnalysisResult> => {
    try {
        const parts: any[] = [];

        // Add text prompt
        if (text) {
            parts.push({ text: `Problem Context / Student Question: ${text}` });
        }

        // Add media if present
        if (file) {
            const base64Data = file.buffer.toString('base64');
            parts.push({
                inlineData: {
                    mimeType: file.mimetype,
                    data: base64Data
                }
            });
        }

        if (parts.length === 0) {
            throw new Error("Please provide text or a file to analyze.");
        }

        // Call Gemini API
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: {
                role: 'user',
                parts: parts
            },
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
                responseMimeType: "application/json",
                responseSchema: RESPONSE_SCHEMA,
                temperature: 0.2,
            }
        });

        const jsonText = response.text || "{}";
        const cleanedJson = cleanJsonString(jsonText);
        const parsedData = JSON.parse(cleanedJson);

        // Post-processing to ensure types match strict TypeScript definitions
        const result: AnalysisResult = {
            summary: parsedData.summary,
            nodes: parsedData.nodes.map((node: any) => ({
                ...node,
                parentId: node.parentId === "null" ? null : node.parentId
            }))
        };

        return result;

    } catch (error: any) {
        console.error("Gemini Analysis Error:", error);
        let message = "Failed to analyze the solution.";
        if (error.message) message += ` ${error.message}`;
        throw new Error(message);
    }
};

/**
 * Helper to clean JSON string - handles multiple edge cases:
 * 1. Markdown code blocks (```json ... ```)
 * 2. Explanatory text before/after JSON
 * 3. Extra whitespace
 */
const cleanJsonString = (str: string): string => {
    let cleaned = str.trim();

    // Remove markdown code blocks (handles ```json and plain ```)
    cleaned = cleaned.replace(/```json/gi, '').replace(/```/g, '');

    // Remove any leading/trailing whitespace after stripping code blocks
    cleaned = cleaned.trim();

    // Extract JSON object: find first '{' and last '}'
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');

    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        cleaned = cleaned.substring(firstBrace, lastBrace + 1);
    }

    return cleaned.trim();
};
