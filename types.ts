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
  score?: number; // 0-100 confidence or efficiency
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

export interface UploadState {
  file: File | null;
  previewUrl: string | null;
  text: string;
}