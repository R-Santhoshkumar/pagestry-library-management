const nodemailer = require("nodemailer");
const exphbs = require("nodemailer-express-handlebars");
const path = require("path");

const isConfigured = () =>
  Boolean(process.env.MAILER_EMAIL && process.env.MAILER_PASSWORD);

let cachedTransport = null;

function getTransport() {
  if (!cachedTransport) {
    cachedTransport = nodemailer.createTransport({
      host: "smtp.gmail.com",
      service: "gmail",
      secure: false,
      port: 587,
      auth: {
        user: process.env.MAILER_EMAIL,
        pass: process.env.MAILER_PASSWORD,
      },
    });

    cachedTransport.use(
      "compile",
      exphbs({
        viewEngine: {
          extName: ".hbs",
          partialsDir: path.resolve(__dirname, "../handlebars/"),
          layoutsDir: path.resolve(__dirname, "../handlebars/"),
          defaultLayout: "",
        },
        viewPath: path.resolve(__dirname, "../handlebars/"),
        extName: ".hbs",
      })
    );
  }
  return cachedTransport;
}

const isProd = process.env.NODE_ENV === "production";

async function sendMailSafe(mailOptions) {
  if (!isConfigured()) {
    if (isProd) {
      console.error(`[Mailer] SMTP not configured; refused to send "${mailOptions.subject}" in production.`);
      return { preview: true, error: "SMTP not configured" };
    }
    console.log(
      `[Mailer Preview] To: ${mailOptions.to} | Subject: ${mailOptions.subject}\n${mailOptions.text}`
    );
    return { preview: true };
  }

  try {
    const info = await getTransport().sendMail({
      ...mailOptions,
      from: {
        name: "Pagestry Library",
        address: process.env.MAILER_EMAIL,
      },
    });
    console.log("Email sent:", info.messageId);
    return info;
  } catch (error) {
    console.error("Mailer error:", error.message);
    return { preview: true, error: error.message };
  }
}

module.exports = sendMailSafe;
