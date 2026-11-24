// No-JS booking path: the form posts here when JavaScript is off. The same
// validateBooking runs, then a 303 sends the patient to wa.me (or back to
// /book/?error= with the summary). Nothing is stored, logged or emailed.
import { NextResponse, type NextRequest } from "next/server";
import { bookingValuesFromFormData, validateBooking } from "@/lib/booking";
import { bookingWhatsappUrl } from "@/lib/whatsapp";

export async function POST(req: NextRequest) {
  const back = new URL("/book/", req.url);

  // A bodiless or wrongly-typed POST just means empty values -> validation
  // sends the patient back with the full summary, same as an empty form.
  let values;
  try {
    values = bookingValuesFromFormData(await req.formData());
  } catch {
    values = bookingValuesFromFormData(new FormData());
  }

  // Honeypot: act normal, send the bot nowhere.
  if (values.website.trim()) {
    return NextResponse.redirect(back, 303);
  }

  const res = validateBooking(values);
  if (!res.ok) {
    back.searchParams.set("error", res.errors.map((e) => e.code).join(","));
    return NextResponse.redirect(back, 303);
  }

  return NextResponse.redirect(bookingWhatsappUrl(res.values), 303);
}
