const sendMailSafe = require("./sendSafe");

async function sendBorrowConfirmMail({ title, borrower_name, borrower_email, borrow_date, return_date, register_id }) {
  return sendMailSafe({
    to: borrower_email,
    subject: `Book Issued — ${title}`,
    template: "borrow_confirm",
    context: { title, borrower_name, borrower_email, borrow_date, return_date, register_id },
    text: `Hello ${borrower_name},\n\nYour borrow of "${title}" is confirmed.\n\nMember ID: ${register_id}\nIssue Date: ${borrow_date}\nDue Date: ${return_date}`,
  });
}

module.exports = sendBorrowConfirmMail;
