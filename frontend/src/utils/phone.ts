/** 9 chiffres (numéro guinéen), avec ou sans indicatif +224 / 00224. */
export const isValidPhone = (phone: string) => /^(?:(?:\+|00)224)?\d{9}$/.test(phone.replace(/[\s.-]/g, ""));
