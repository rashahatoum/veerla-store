/** Click-to-chat link for a WhatsApp number in E.164 without "+". */
export function whatsappUrl(number: string): string {
  return `https://wa.me/${number}`;
}

/** Link that opens the visitor's mail app with the address filled in. */
export function mailtoUrl(email: string): string {
  return `mailto:${email}`;
}

/**
 * Splits an address after "@" so a narrow column can wrap it there:
 * "info@veerlastore.com" → ["info@", "veerlastore.com"] (display only).
 */
export function emailParts(email: string): [string, string] {
  const at = email.indexOf("@") + 1;
  return [email.slice(0, at), email.slice(at)];
}

/** Syrian numbers: "963981021497" → "+963 981 021 497" (display only). */
export function formatPhone(number: string): string {
  const country = number.slice(0, 3);
  const rest = number.slice(3).match(/.{1,3}/g) ?? [];
  return `+${[country, ...rest].join(" ")}`;
}
