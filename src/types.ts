export interface PersonalValue {
  id: string;
  name: string;
  importance: number; // 1 to 10
}

export interface DecisionContext {
  problem: string;
  options: string[];
  values: PersonalValue[];
}

export interface AnalysisResult {
  prosCons?: {
    option: string;
    pros: string[];
    cons: string[];
  }[];
  swot?: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  comparisonTable?: {
    criteria: string[];
    rows: {
      option: string;
      values: string[];
    }[];
  };
  summary: string;
}

export type AnalysisType = 'pros-cons' | 'swot' | 'comparison';
