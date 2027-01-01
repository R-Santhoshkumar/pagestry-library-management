const sendMailSafe = require("./sendSafe");

async function sendReturnStudMail({ title, borrower_name, borrower_email, borrow_date, return_date, register_id }) {
  return sendMailSafe({
    to: borrower_email,
    subject: `Return Request Received — ${title}`,
    template: "Return_Stud_Mail",
    context: { title, borrower_name, borrower_email, borrow_date, return_date, register_id },
    text: `Hello ${borrower_name},\n\nYour return request for "${title}" has been received. Please hand the copy to the library desk to complete check-in.\n\nMember ID: ${register_id}`,
  });
}

module.exports = sendReturnStudMail;
