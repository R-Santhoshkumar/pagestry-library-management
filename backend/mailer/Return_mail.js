const sendMailSafe = require("./sendSafe");

async function sendReturnMail({ title, borrower_name, borrower_email, borrow_date, return_date, register_id }) {
  return sendMailSafe({
    to: process.env.MAILER_EMAIL || process.env.LIBRARIAN_EMAIL || "admin@pagestry.app",
    subject: `New Return Request — ${title}`,
    template: "Return_mail",
    context: { title, borrower_name, borrower_email, borrow_date, return_date, register_id },
    text: `A return request has been submitted.\n\nBook: ${title}\nMember: ${borrower_name} (${register_id})\nEmail: ${borrower_email}\nIssue Date: ${borrow_date}\nDue Date: ${return_date}`,
  });
}

module.exports = sendReturnMail;
