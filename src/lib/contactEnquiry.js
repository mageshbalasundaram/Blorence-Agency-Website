// Empty phone is optional; null means invalid. Keep existing Indian local
// storage format so equivalent inputs and retry fingerprints remain stable.
export function normalizePhone(value) {
  if (typeof value !== "string" || value.length > 64) return null;
  if (!value.trim()) return "";
  const cleaned = value.trim().replace(/[\s().-]/g, "");
  const indian = /^(?:(?:\+?91|0))?(\d{10})$/.exec(cleaned);
  if (indian) return indian[1];
  // Explicit country code is required for other countries. This is syntactic
  // validation, not verification of the number's existence or ownership.
  if (cleaned.startsWith("+91")) return null;
  return /^\+[1-9]\d{6,14}$/.test(cleaned) ? cleaned : null;
}

export function validateContact(data) {
  const errors = {};
  if (!data.name.trim()) errors.name = "Name is required";
  if (!data.email.trim()) errors.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.email = "Enter a valid email";
  }
  if (normalizePhone(data.phoneNumber) === null) {
    errors.phoneNumber = "Enter a 10-digit Indian number or an international number starting with + and a country code, or leave it blank.";
  }
  if (data.helpNeeded.length === 0) errors.helpNeeded = "Please select a help option";
  if (!data.message.trim()) errors.message = "Message is required";
  if (!data.investment) errors.investment = "Budget is required";
  return errors;
}

export async function submitContact(data, { save, notify }) {
  const errors = validateContact(data);
  if (Object.keys(errors).length) throw new Error("Invalid enquiry");
  const fields = {
    name: data.name.trim(),
    email: data.email.trim(),
    brandName: data.brandName.trim(),
    phoneNumber: normalizePhone(data.phoneNumber),
    message: data.message.trim(),
    helpNeeded: data.helpNeeded,
    brandDescription: data.brandDescription.trim(),
    brandLink: data.brandLink.trim(),
    investment: data.investment,
  };

  // Never notify or tell the visitor we received an enquiry until the selected database accepts it.
  await save({
    name: fields.name,
    email: fields.email,
    phone_number: fields.phoneNumber,
    help_needed: fields.helpNeeded,
    investment: fields.investment,
    brand_name: fields.brandName,
    brand_description: fields.brandDescription,
    brand_link: fields.brandLink,
    message: fields.message,
  });

  try {
    await notify({ ...fields, phoneNumber: fields.phoneNumber || "Not provided", helpNeeded: fields.helpNeeded.join(", ") });
    return { notified: true };
  } catch {
    // A rejected email does not undo the insert. Don't prompt the visitor to resend.
    return { notified: false };
  }
}
