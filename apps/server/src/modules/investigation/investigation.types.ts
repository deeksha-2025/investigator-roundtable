import { InvestigationStatus } from "@prisma/client";

export interface CreateInvestigationInput {
  title: string;
  description?: string;
}

export interface UpdateInvestigationInput {
  title?: string;
  description?: string;
  status?: InvestigationStatus;
}
