import emailjs from "@emailjs/browser";

/** Sends the contact form through EmailJS (public keys; the template is configured in EmailJS). */
export function sendContactEmail(username: string, email: string, message: string) {
  return emailjs.send(
    process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "",
    process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "",
    { username, Email: email, message },
    { publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "" },
  );
}
