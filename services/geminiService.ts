import { AnalysisResult } from '../types';

// API Server URL - uses Vite proxy in development
const API_BASE_URL = '/api';

export const analyzeSolution = async (
  text: string,
  file: File | null
): Promise<AnalysisResult> => {
  try {
    const formData = new FormData();

    // Add text if provided
    if (text) {
      formData.append('text', text);
    }

    // Add file if provided
    if (file) {
      formData.append('file', file);
    }

    if (!text && !file) {
      throw new Error("Please provide text or a file to analyze.");
    }

    // Call backend API
    const response = await fetch(`${API_BASE_URL}/analyze`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(errorData.error || `Server error: ${response.status}`);
    }

    const result: AnalysisResult = await response.json();

    // Post-processing to ensure types match strict TypeScript definitions
    return {
      summary: result.summary,
      nodes: result.nodes.map((node: any) => ({
        ...node,
        parentId: node.parentId === "null" ? null : node.parentId
      }))
    };

  } catch (error: any) {
    console.error("Analysis Error:", error);
    let message = "Failed to analyze the solution.";
    if (error.message) message += ` ${error.message}`;
    throw new Error(message);
  }
};