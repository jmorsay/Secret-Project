type EmailMessage = {
  to: string;
  subject: string;
  text: string;
};

export async function sendEmail(message: EmailMessage) {
  if (process.env.NODE_ENV !== "production") {
    console.info(`[email:dev] ${message.to} | ${message.subject} | ${message.text}`);
  }
}
