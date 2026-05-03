export function truncateLabel(value, maxLength = 14) {
  const text = String(value || "").trim();

  if (text.length <= maxLength) {
    return text;
  }

  return `${text.slice(0, maxLength).trim()}...`;
}

export function getCompanyTooltipLabel(label) {
  return String(label || "");
}

export const executiveTooltipStyle = {
  borderRadius: "12px",
  border: "1px solid #dde3df",
  boxShadow: "0 10px 28px rgba(20, 40, 31, 0.08)",
};
