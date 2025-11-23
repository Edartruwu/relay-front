import { env } from "../env";
import { ApiClient } from "./client";

const apiClient = new ApiClient({
  baseURL: env.relayApiUrl,
  apiKey: env.relayApiKey,
});

export default apiClient;
