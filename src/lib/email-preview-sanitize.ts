const TRACKING_HINT = /(pixel|track|beacon|open\.gif|spacer\.gif)/i;

export function sanitizePreviewHtml(html: string) {
  let output = String(html || "");
  output = output.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  output = output.replace(/<script\b[^>]*\/?>/gi, "");
  output = output.replace(/<\/?(iframe|object|embed|form|link|base|meta)[^>]*>/gi, "");
  output = output.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  output = output.replace(/\s(href|src|action)\s*=\s*(['"])\s*javascript:[^'"]*\2/gi, "");
  output = output.replace(/<img\b([^>]*)>/gi, (full, attrs: string) => {
    const srcMatch = attrs.match(/\ssrc\s*=\s*(['"])(.*?)\1/i);
    const src = srcMatch?.[2] || "";
    if (!src || TRACKING_HINT.test(src) || src.startsWith("http://")) {
      return "";
    }
    if (src.startsWith("https://") || src.startsWith("data:image/")) {
      return `<img${attrs} referrerpolicy="no-referrer" />`;
    }
    return "";
  });
  const csp =
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https: data:; style-src 'unsafe-inline'; font-src 'none'; connect-src 'none'; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'; script-src 'none'">`;
  if (/<head[\s>]/i.test(output)) {
    return output.replace(/<head([^>]*)>/i, `<head$1>${csp}`);
  }
  return `<!DOCTYPE html><html><head>${csp}</head><body>${output}</body></html>`;
}

export function previewSrcDoc(html: string) {
  return sanitizePreviewHtml(html);
}
