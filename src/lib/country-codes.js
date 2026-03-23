/**
 * Country dial codes with ISO 3166-1 alpha-2 for flag emoji.
 * dial is stored in user.phonecode (e.g. "+1", "+91").
 */
export const COUNTRY_DIAL_CODES = [
  { code: "US", dial: "+1", name: "United States" },
  { code: "CA", dial: "+1", name: "Canada" },
  { code: "GB", dial: "+44", name: "United Kingdom" },
  { code: "AU", dial: "+61", name: "Australia" },
  { code: "IN", dial: "+91", name: "India" },
  { code: "DE", dial: "+49", name: "Germany" },
  { code: "FR", dial: "+33", name: "France" },
  { code: "IT", dial: "+39", name: "Italy" },
  { code: "ES", dial: "+34", name: "Spain" },
  { code: "NL", dial: "+31", name: "Netherlands" },
  { code: "BR", dial: "+55", name: "Brazil" },
  { code: "MX", dial: "+52", name: "Mexico" },
  { code: "JP", dial: "+81", name: "Japan" },
  { code: "KR", dial: "+82", name: "South Korea" },
  { code: "CN", dial: "+86", name: "China" },
  { code: "SG", dial: "+65", name: "Singapore" },
  { code: "AE", dial: "+971", name: "United Arab Emirates" },
  { code: "SA", dial: "+966", name: "Saudi Arabia" },
  { code: "ZA", dial: "+27", name: "South Africa" },
  { code: "NG", dial: "+234", name: "Nigeria" },
  { code: "EG", dial: "+20", name: "Egypt" },
  { code: "KE", dial: "+254", name: "Kenya" },
  { code: "PK", dial: "+92", name: "Pakistan" },
  { code: "BD", dial: "+880", name: "Bangladesh" },
  { code: "PH", dial: "+63", name: "Philippines" },
  { code: "VN", dial: "+84", name: "Vietnam" },
  { code: "TH", dial: "+66", name: "Thailand" },
  { code: "MY", dial: "+60", name: "Malaysia" },
  { code: "ID", dial: "+62", name: "Indonesia" },
  { code: "PL", dial: "+48", name: "Poland" },
  { code: "RU", dial: "+7", name: "Russia" },
  { code: "TR", dial: "+90", name: "Turkey" },
  { code: "SE", dial: "+46", name: "Sweden" },
  { code: "NO", dial: "+47", name: "Norway" },
  { code: "CH", dial: "+41", name: "Switzerland" },
  { code: "AT", dial: "+43", name: "Austria" },
  { code: "BE", dial: "+32", name: "Belgium" },
  { code: "IE", dial: "+353", name: "Ireland" },
  { code: "PT", dial: "+351", name: "Portugal" },
  { code: "GR", dial: "+30", name: "Greece" },
  { code: "CZ", dial: "+420", name: "Czech Republic" },
  { code: "RO", dial: "+40", name: "Romania" },
  { code: "HU", dial: "+36", name: "Hungary" },
  { code: "IL", dial: "+972", name: "Israel" },
  { code: "NZ", dial: "+64", name: "New Zealand" },
  { code: "AR", dial: "+54", name: "Argentina" },
  { code: "CL", dial: "+56", name: "Chile" },
  { code: "CO", dial: "+57", name: "Colombia" },
  { code: "PE", dial: "+51", name: "Peru" },
  { code: "HK", dial: "+852", name: "Hong Kong" },
  { code: "TW", dial: "+886", name: "Taiwan" },
];

/** Get flag emoji from ISO 3166-1 alpha-2 country code */
export function getFlagEmoji(countryCode) {
  if (!countryCode || countryCode.length !== 2) return "";
  return countryCode
    .toUpperCase()
    .split("")
    .map((c) => String.fromCodePoint(127397 + c.charCodeAt(0)))
    .join("");
}
