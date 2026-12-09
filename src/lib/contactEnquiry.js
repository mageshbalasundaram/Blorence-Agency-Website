export function normalizePhone(value) {
  const cleaned = value.trim().replace(/[\s().-]/g, "");
  const match = /^(?:(?:\+?91|0))?(\d{10})$/.exec(cleaned);
  return match?.[1] ?? null;
}

export function validateContact(data) {
  const errors = {};
  if (!data.name.trim()) errors.name = "Name is required";
  if (!data.email.trim()) errors.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.email = "Enter a valid email";
  }
  if (!normalizePhone(data.phoneNumber)) {
    errors.phoneNumber = "Enter a 10-digit phone number (with or without +91)";
  }
  if (data.helpNeeded.length === 0) errors.helpNeeded = "Please select a help option";
  if (!data.message.trim()) errors.message = "Message is required";
  if (!data.investment) errors.investment = "Budget is required";
  return errors;
}

export async function submitContact(data, { save, notify }) {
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

  // Never notify or tell the visitor we received an enquiry until Supabase accepts it.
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
    await notify({ ...fields, helpNeeded: fields.helpNeeded.join(", ") });
    return { notified: true };
  } catch {
    // A rejected email does not undo the insert. Don't prompt the visitor to resend.
    return { notified: false };
  }
}
