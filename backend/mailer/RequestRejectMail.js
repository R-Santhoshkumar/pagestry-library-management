const sendMailSafe = require("./sendSafe");

async function sendRequestRejectMail({ title, borrower_name, borrower_email, borrow_date, return_date, register_id, request_type }) {
  return sendMailSafe({
    to: borrower_email,
    subject: `${request_type} Declined — ${title}`,
    template: "Reject_mail",
    context: { title, borrower_name, borrower_email, borrow_date, return_date, register_id, request_type },
    text: `Hello ${borrower_name},\n\nYour ${request_type} for "${title}" could not be approved at this time. Please contact the library desk for details.\n\nMember ID: ${register_id}`,
  });
}

module.exports = sendRequestRejectMail;
