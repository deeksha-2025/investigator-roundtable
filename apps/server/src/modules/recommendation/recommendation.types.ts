import { RecommendationSeverity, RecommendationType } from "@prisma/client";

export interface AgentRecommendationInput {
  type: RecommendationType;
  severity: RecommendationSeverity;
  title: string;
  message: string;
  action?: string | null;
}

export interface RecommendationResult {
  total: number;
  warnings: number;
  items: AgentRecommendationInput[];
}
