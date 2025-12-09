import { AnalysisResult, PathType } from './types';

export const MOCK_ANALYSIS_RESULT: AnalysisResult = {
  summary: {
    problemStatement: "Calculate the integral: ∫ x * cos(x) dx",
    mainIssue: "Incorrect choice of integration method (Substitution vs. By Parts)",
    score: 65,
    feedback: "You attempted to use u-substitution which led to a complex dead-end. The 'Genius' path uses Integration by Parts for a cleaner solution."
  },
  nodes: [
    // Root
    {
      id: "root",
      label: "Start: ∫ x cos(x) dx",
      description: "Initial Problem state",
      type: PathType.ROOT,
      parentId: null,
      formula: "\\int x \\cos(x) dx"
    },
    // Student Path (Red/Orange) - Trying Substitution
    {
      id: "s1",
      label: "Attempt: u = x",
      description: "Student tries u-substitution setting u = x",
      type: PathType.STUDENT,
      parentId: "root",
      score: 40,
      formula: "u = x, du = dx"
    },
    {
      id: "s2",
      label: "Result: ∫ u cos(u) du",
      description: "Substitution results in the exact same integral form.",
      type: PathType.STUDENT,
      parentId: "s1",
      score: 20,
      formula: "\\int u \\cos(u) du"
    },
    {
      id: "s3",
      label: "Stuck / Loop",
      description: "No simplification achieved. Recursive loop detected.",
      type: PathType.STUDENT,
      parentId: "s2",
      score: 0
    },
    // Genius Path (Green/Blue) - Integration by Parts
    {
      id: "g1",
      label: "Strategy: Int. by Parts",
      description: "Identify u and dv for ∫ u dv = uv - ∫ v du",
      type: PathType.GENIUS,
      parentId: "root",
      score: 95,
      formula: "\\int u dv = uv - \\int v du"
    },
    {
      id: "g2",
      label: "Set Variables",
      description: "Choose u = x (to differentiate) and dv = cos(x)dx (to integrate)",
      type: PathType.GENIUS,
      parentId: "g1",
      score: 100,
      formula: "u=x, dv=\\cos(x)dx"
    },
    {
      id: "g3",
      label: "Compute Derivatives",
      description: "Calculate du = dx and v = sin(x)",
      type: PathType.GENIUS,
      parentId: "g2",
      score: 100,
      formula: "du=dx, v=\\sin(x)"
    },
    {
      id: "g4",
      label: "Apply Formula",
      description: "Substitute back into the parts formula",
      type: PathType.GENIUS,
      parentId: "g3",
      score: 100,
      formula: "x\\sin(x) - \\int \\sin(x) dx"
    },
    {
      id: "g5",
      label: "Final Solve",
      description: "Integrate sin(x) to get -cos(x) and add constant C",
      type: PathType.GENIUS,
      parentId: "g4",
      score: 100,
      formula: "x\\sin(x) + \\cos(x) + C"
    },
    // Another Branch (Alternative correct but slower)
    {
      id: "b1",
      label: "Alt: Tabular Method",
      description: "Using tabular integration shortcut",
      type: PathType.BRANCH,
      parentId: "g1",
      score: 90
    }
  ]
};