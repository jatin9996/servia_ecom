function copyWithFallback(value: string) {
  const input = document.createElement("textarea");
  input.value = value;
  input.setAttribute("aria-hidden", "true");
  input.style.position = "fixed";
  input.style.top = "0";
  input.style.left = "0";
  input.style.width = "2px";
  input.style.height = "2px";
  input.style.padding = "0";
  input.style.border = "none";
  input.style.outline = "none";
  input.style.boxShadow = "none";
  input.style.background = "transparent";
  document.body.appendChild(input);
  input.focus();
  input.select();
  input.setSelectionRange(0, value.length);
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  document.body.removeChild(input);
  return copied;
}

export async function copyText(value: string) {
  if (typeof document === "undefined") return false;

  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall through to the selection-based copy when permission is denied.
    }
  }

  return copyWithFallback(value);
}
