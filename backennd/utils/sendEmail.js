const nodemailer = require("nodemailer");
const crypto     = require("crypto");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ─── Email 1 : Bienvenue avec identifiants ───────────────────
const sendWelcomeEmail = async (companyName, email, password, role) => {
  const loginUrl = process.env.FRONTEND_URL || "http://localhost:5173";

  await transporter.sendMail({
    from   : `"Energy AI Platform" <${process.env.EMAIL_USER}>`,
    to     : email,
    subject: "✅ Votre compte Energy AI a été créé",
    html   : `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">

  <div style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);">

    <!-- Header -->
    <div style="background:linear-gradient(135deg,#0F766E,#00d296);padding:40px 30px;text-align:center;">
      <div style="font-size:36px;">⚡</div>
      <h1 style="color:#ffffff;margin:10px 0 4px;font-size:24px;">Energy AI</h1>
      <p style="color:rgba(255,255,255,0.85);margin:0;font-size:14px;">Plateforme de supervision energetique</p>
    </div>

    <!-- Body -->
    <div style="padding:36px 30px;">

      <h2 style="color:#111827;margin:0 0 8px;">Bienvenue, ${companyName} 👋</h2>
      <p style="color:#6B7280;font-size:15px;margin:0 0 28px;">
        Votre compte a ete cree avec succes par l'administrateur. 
        Voici vos identifiants de connexion :
      </p>

      <!-- Credentials box -->
      <div style="background:#F0FDF4;border:1px solid #10B981;border-radius:12px;padding:24px;margin-bottom:28px;">
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="padding:10px 0;color:#6B7280;font-size:13px;width:140px;">📧 Email</td>
            <td style="padding:10px 0;color:#111827;font-weight:bold;font-size:14px;">${email}</td>
          </tr>
          <tr style="border-top:1px solid #D1FAE5;">
            <td style="padding:10px 0;color:#6B7280;font-size:13px;">🔑 Mot de passe</td>
            <td style="padding:10px 0;">
              <span style="background:#111827;color:#00d296;padding:4px 12px;border-radius:6px;font-family:monospace;font-size:14px;letter-spacing:1px;">
                ${password}
              </span>
            </td>
          </tr>
          <tr style="border-top:1px solid #D1FAE5;">
            <td style="padding:10px 0;color:#6B7280;font-size:13px;">👤 Role</td>
            <td style="padding:10px 0;">
              <span style="background:${role === 'admin' ? '#FEF3C7' : '#DBEAFE'};color:${role === 'admin' ? '#D97706' : '#1D4ED8'};padding:3px 10px;border-radius:20px;font-size:12px;font-weight:bold;text-transform:uppercase;">
                ${role}
              </span>
            </td>
          </tr>
        </table>
      </div>

      <!-- Warning -->
      <div style="background:#FEF3C7;border-left:4px solid #F59E0B;border-radius:6px;padding:14px 16px;margin-bottom:28px;">
        <p style="margin:0;color:#92400E;font-size:13px;">
          ⚠️ <strong>Important :</strong> Changez votre mot de passe apres votre premiere connexion pour securiser votre compte.
        </p>
      </div>

      <!-- CTA Button -->
      <div style="text-align:center;margin-bottom:28px;">
        <a href="${loginUrl}"
           style="display:inline-block;background:linear-gradient(135deg,#0F766E,#00d296);color:#ffffff;padding:14px 36px;text-decoration:none;border-radius:10px;font-weight:bold;font-size:15px;letter-spacing:0.5px;">
          🚀 Acceder au Dashboard
        </a>
      </div>

      <p style="color:#9CA3AF;font-size:12px;text-align:center;margin:0;">
        Si vous n'attendiez pas cet email, ignorez-le.
      </p>
    </div>

    <!-- Footer -->
    <div style="background:#F9FAFB;padding:20px 30px;text-align:center;border-top:1px solid #E5E7EB;">
      <p style="color:#9CA3AF;font-size:12px;margin:0;">
        © 2026 Energy AI Platform · Tous droits reserves
      </p>
    </div>

  </div>
</body>
</html>
    `,
  });
};

// ─── Email 2 : Lien d'invitation (reset mot de passe) ────────
const sendInvitationLink = async (companyName, email, role, resetToken) => {
  const loginUrl    = process.env.FRONTEND_URL || "http://localhost:5173";
  const inviteUrl   = `${loginUrl}/reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`;

  await transporter.sendMail({
    from   : `"Energy AI Platform" <${process.env.EMAIL_USER}>`,
    to     : email,
    subject: "🔗 Invitation — Activez votre compte Energy AI",
    html   : `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">

  <div style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);">

    <!-- Header -->
    <div style="background:linear-gradient(135deg,#0F766E,#00d296);padding:40px 30px;text-align:center;">
      <div style="font-size:36px;">🔗</div>
      <h1 style="color:#ffffff;margin:10px 0 4px;font-size:24px;">Energy AI</h1>
      <p style="color:rgba(255,255,255,0.85);margin:0;font-size:14px;">Invitation a rejoindre la plateforme</p>
    </div>

    <!-- Body -->
    <div style="padding:36px 30px;">

      <h2 style="color:#111827;margin:0 0 8px;">Bonjour ${companyName} 👋</h2>
      <p style="color:#6B7280;font-size:15px;margin:0 0 20px;">
        Vous avez ete invite a rejoindre la plateforme <strong>Energy AI</strong> 
        en tant que <strong>${role}</strong>.
      </p>
      <p style="color:#6B7280;font-size:15px;margin:0 0 28px;">
        Cliquez sur le bouton ci-dessous pour activer votre compte et definir votre mot de passe.
      </p>

      <!-- Role badge -->
      <div style="text-align:center;margin-bottom:24px;">
        <span style="background:${role === 'admin' ? '#FEF3C7' : '#DBEAFE'};color:${role === 'admin' ? '#D97706' : '#1D4ED8'};padding:6px 16px;border-radius:20px;font-size:13px;font-weight:bold;text-transform:uppercase;">
          Role : ${role}
        </span>
      </div>

      <!-- CTA Button -->
      <div style="text-align:center;margin-bottom:24px;">
        <a href="${inviteUrl}"
           style="display:inline-block;background:linear-gradient(135deg,#0F766E,#00d296);color:#ffffff;padding:14px 36px;text-decoration:none;border-radius:10px;font-weight:bold;font-size:15px;">
          ✅ Activer mon compte
        </a>
      </div>

      <!-- Link fallback -->
      <div style="background:#F9FAFB;border-radius:8px;padding:14px;margin-bottom:24px;">
        <p style="margin:0 0 6px;color:#6B7280;font-size:12px;">Ou copiez ce lien dans votre navigateur :</p>
        <p style="margin:0;color:#0F766E;font-size:11px;word-break:break-all;">${inviteUrl}</p>
      </div>

      <!-- Expiry warning -->
      <div style="background:#FEF2F2;border-left:4px solid #EF4444;border-radius:6px;padding:14px 16px;">
        <p style="margin:0;color:#991B1B;font-size:13px;">
          ⏰ Ce lien est valable <strong>24 heures</strong>. Apres expiration, contactez votre administrateur.
        </p>
      </div>
    </div>

    <!-- Footer -->
    <div style="background:#F9FAFB;padding:20px 30px;text-align:center;border-top:1px solid #E5E7EB;">
      <p style="color:#9CA3AF;font-size:12px;margin:0;">
        © 2026 Energy AI Platform · Tous droits reserves
      </p>
    </div>

  </div>
</body>
</html>
    `,
  });
};

module.exports = { sendWelcomeEmail, sendInvitationLink };