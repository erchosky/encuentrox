const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function replaceAngleBrackets(value: string) {
  return value.replace(/</g, "‹").replace(/>/g, "›");
}

export function sanitizePlainText(value: string) {
  return replaceAngleBrackets(value.replace(/\r\n/g, "\n").replace(CONTROL_CHARS, "").trim());
}

export function sanitizeSingleLineText(value: string) {
  return sanitizePlainText(value).replace(/\s+/g, " ");
}

export function sanitizeMultilineText(value: string) {
  return sanitizePlainText(value).replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n");
}

export function sanitizeContactValue(value?: string | null) {
  if (!value) {
    return null;
  }

  const normalized = sanitizeSingleLineText(value).replace(/[^\d+\s()-]/g, "");
  return normalized || null;
}
