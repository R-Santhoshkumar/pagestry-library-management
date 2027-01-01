const sendMailSafe = require("./sendSafe");

async function sendBorrowRequestStudMail({ title, borrower_name, borrower_email, borrow_date, return_date, register_id }) {
  return sendMailSafe({
    to: borrower_email,
    subject: `Borrow Request Received — ${title}`,
    template: "Borrow_Request_Stud_Mail",
    context: { title, borrower_name, borrower_email, borrow_date, return_date, register_id },
    text: `Hello ${borrower_name},\n\nYour borrow request for "${title}" has been submitted for review.\n\nMember ID: ${register_id}\nIssue Date: ${borrow_date}\nDue Date: ${return_date}`,
  });
}

module.exports = sendBorrowRequestStudMail;
