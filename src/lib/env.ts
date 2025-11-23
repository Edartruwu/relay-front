type Env = {
  // Required values (will throw if accessed and missing)
  readonly relayApiUrl: string;
  readonly relayApiKey: string;
  readonly relayTenantId: string;

  // Safe checks - never throw
  hasRelayApiUrl(): boolean;
  hasRelayApiKey(): boolean;
  hasRelayTenantID(): boolean;
};

function getRequiredEnv(
  key: "VITE_API_URL" | "VITE_API_KEY" | "VITE_TENANT_ID",
): string {
  const value = import.meta.env[key];

  if (!value || typeof value !== "string") {
    throw new Error(`Missing or invalid env var: ${key}`);
  }

  return value;
}

export const env: Env = {
  // Lazy getters: errors only when you *access* them,
  // not when the module is imported.
  get relayApiUrl() {
    return getRequiredEnv("VITE_API_URL");
  },

  get relayApiKey() {
    return getRequiredEnv("VITE_API_KEY");
  },
  get relayTenantId() {
    return getRequiredEnv("VITE_TENANT_ID");
  },

  hasRelayApiUrl() {
    const value = import.meta.env.VITE_API_URL;
    return typeof value === "string" && value.trim().length > 0;
  },

  hasRelayApiKey() {
    const value = import.meta.env.VITE_API_KEY;
    return typeof value === "string" && value.trim().length > 0;
  },

  hasRelayTenantID() {
    const value = import.meta.env.VITE_TENANT_ID;
    return typeof value === "string" && value.trim().length > 0;
  },
};
