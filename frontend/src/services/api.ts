import axios from "axios";
import type { StartupInput, Validation, ValidationListItem, AgentInfo } from "@/types";

const BASE = "/startup/api";

const api = axios.create({ baseURL: BASE });

export const submitValidation = async (data: StartupInput): Promise<Validation> => {
  const res = await api.post("/validate", data);
  return res.data;
};

export const getValidation = async (id: number): Promise<Validation> => {
  const res = await api.get(`/validation/${id}`);
  return res.data;
};

export const getValidations = async (): Promise<ValidationListItem[]> => {
  const res = await api.get("/validations");
  return res.data;
};

export const getAgents = async (): Promise<{ agents: AgentInfo[] }> => {
  const res = await api.get("/agents");
  return res.data;
};

export const getReportUrl = (id: number) => `${BASE}/validation/${id}/report`;
