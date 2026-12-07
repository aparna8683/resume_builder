export const normalizeOrigin = (value) => {
  if (typeof value !== "string") return "";
  const cleaned = value.trim().replace(/^['"]|['"]$/g, "").replace(/\/+$/, "");
  if (!cleaned) return "";
  try {
    return new URL(cleaned).origin;
  } catch {
    return cleaned;
  }
};

export const parseAllowedOrigins = (rawClientUrl = "") =>
  rawClientUrl
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);
