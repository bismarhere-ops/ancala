/**
 * The number wa.me wants: country code first, digits only. People write an
 * Indonesian mobile number as 0812…, 812…, +62 812…, +62 0812… or 0062 812….
 * Null when it cannot be a phone number.
 */
export function whatsappNumber(phone: string) {
  let digits = phone.replace(/\D/g, "").replace(/^00/, "");
  const withCountry = /^\s*\(?(?:\+|00)/.test(phone);
  if (!withCountry && digits.startsWith("8")) digits = `62${digits}`;
  digits = digits.replace(/^(?:62)?0+(?=[1-9])/, "62");
  return digits.length >= 9 && digits.length <= 15 ? digits : null;
}
