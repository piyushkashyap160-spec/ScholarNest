const SUBJECTS = {
  en: 'Your ScholarNest Verification Code',
  hi: 'आपका ScholarNest सत्यापन कोड',
  kn: 'ನಿಮ್ಮ ScholarNest ಪರಿಶೀಲನಾ ಕೋಡ್'
};

const COPY = {
  en: {
    heading: 'Verify your email address',
    body: 'Use the 6-digit code below to finish creating your ScholarNest account. This code expires in 10 minutes.',
    ignore: 'If you did not request this code, you can safely ignore this email.'
  },
  hi: {
    heading: 'अपना ईमेल पता सत्यापित करें',
    body: 'अपना ScholarNest खाता बनाने के लिए नीचे दिए गए 6 अंकों के कोड का उपयोग करें। यह कोड 10 मिनट में समाप्त हो जाएगा।',
    ignore: 'यदि आपने यह कोड नहीं माँगा है, तो इस ईमेल को अनदेखा कर दें।'
  },
  kn: {
    heading: 'ನಿಮ್ಮ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ಪರಿಶೀಲಿಸಿ',
    body: 'ನಿಮ್ಮ ScholarNest ಖಾತೆಯನ್ನು ರಚಿಸಲು ಕೆಳಗಿನ 6-ಅಂಕಿಯ ಕೋಡ್ ಬಳಸಿ. ಈ ಕೋಡ್ 10 ನಿಮಿಷಗಳಲ್ಲಿ ಅವಧಿ ಮುಗಿಯುತ್ತದೆ.',
    ignore: 'ನೀವು ಈ ಕೋಡ್ ವಿನಂತಿಸದಿದ್ದರೆ, ಈ ಇಮೇಲ್ ಅನ್ನು ನಿರ್ಲಕ್ಷಿಸಿ.'
  }
};

export const isEmailOtpConfigured = () =>
  Boolean(process.env.BREVO_API_KEY && process.env.SENDER_EMAIL);

export const sendOtpEmail = async ({ to, otp, lang = 'en' }) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.SENDER_EMAIL;
  const senderName = process.env.SENDER_NAME || 'ScholarNest';

  if (!apiKey || !senderEmail) {
    const err = new Error('Email OTP service is not configured on the server yet.');
    err.statusCode = 503;
    throw err;
  }

  const locale = COPY[lang] ? lang : 'en';
  const copy = COPY[locale];
  const subject = SUBJECTS[locale];

  const htmlContent = `
    <div style="font-family:Inter,Arial,sans-serif;background:#FAF7F2;padding:32px 16px;">
      <div style="max-width:460px;margin:0 auto;background:#FFFFFF;border:1px solid #E7E5E4;border-radius:16px;padding:32px;">
        <div style="font-size:20px;font-weight:800;color:#0F172A;margin-bottom:20px;">
          Scholar<span style="color:#0F766E;">Nest</span>
        </div>
        <h1 style="font-size:20px;font-weight:700;color:#0F172A;margin:0 0 10px;">${copy.heading}</h1>
        <p style="font-size:14px;line-height:1.6;color:#475569;margin:0 0 24px;">${copy.body}</p>
        <div style="background:#F0FDFA;border:1px solid #99F6E4;border-radius:12px;padding:18px;text-align:center;margin-bottom:24px;">
          <span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:30px;font-weight:800;letter-spacing:8px;color:#0F766E;">${otp}</span>
        </div>
        <p style="font-size:12px;color:#64748B;margin:0;">${copy.ignore}</p>
      </div>
    </div>
  `;

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': apiKey
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to }],
      subject,
      htmlContent,
      textContent: `${copy.heading}\n\n${copy.body}\n\nOTP: ${otp}\n\n${copy.ignore}`
    })
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    console.error('[Email OTP Error]:', response.status, errText);
    const err = new Error('Could not send OTP email. Please try again later.');
    err.statusCode = 502;
    throw err;
  }
};
