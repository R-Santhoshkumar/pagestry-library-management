const sendMailSafe = require("./sendSafe");

async function sendOTPMail({ title, borrower_name, borrower_email, otp }) {
  return sendMailSafe({
    to: borrower_email,
    subject: "Your Pagestry OTP Verification Code",
    template: "otp",
    context: { borrower_name, title, otp },
    text: `Hello ${borrower_name},\n\nYou requested to verify a library action for "${title}".\n\nYour OTP code is: ${otp}\n\nThis code expires in 10 minutes.`,
  });
}

module.exports = sendOTPMail;
