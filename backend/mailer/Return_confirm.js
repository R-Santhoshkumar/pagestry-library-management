const sendMailSafe = require("./sendSafe");

async function sendReturnConfirmMail({ title, borrower_name, borrower_email, borrow_date, return_date, register_id }) {
  return sendMailSafe({
    to: borrower_email,
    subject: `Return Confirmed — ${title}`,
    template: "Return_confirm",
    context: { title, borrower_name, borrower_email, borrow_date, return_date, register_id },
    text: `Hello ${borrower_name},\n\nYour return of "${title}" has been confirmed. Thank you for using Pagestry Library.\n\nMember ID: ${register_id}`,
  });
}

module.exports = sendReturnConfirmMail;
