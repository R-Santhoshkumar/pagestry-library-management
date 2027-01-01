const sendMailSafe = require("./sendSafe");

async function sendMail({ title, borrower_name, borrower_email, borrow_date, return_date, register_id }) {
  return sendMailSafe({
    to: process.env.MAILER_EMAIL || process.env.LIBRARIAN_EMAIL || "admin@pagestry.app",
    subject: `New Borrow Request — ${title}`,
    template: "borrow_request",
    context: { title, borrower_name, borrower_email, borrow_date, return_date, register_id },
    text: `New borrow request submitted.\n\nBook: ${title}\nMember: ${borrower_name} (${register_id})\nEmail: ${borrower_email}\nIssue Date: ${borrow_date}\nDue Date: ${return_date}`,
  });
}

module.exports = sendMail;
