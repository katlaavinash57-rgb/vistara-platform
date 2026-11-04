const fs = require('fs');
const path = 'C:/Users/katla/Documents/vistara-fresh/src/components/Auth/LandingPage.jsx';
let content = fs.readFileSync(path, 'utf8');

const target = `{emailDebugOtp ? (
                  <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-[11px]">
                    ⚡ <strong>Live Email Code:</strong> <code className="bg-black/50 px-2 py-0.5 rounded text-white font-mono text-sm tracking-widest">{emailDebugOtp}</code>
                    <span className="text-[10px] text-emerald-400 block mt-0.5">(Valid for 5 minutes · Sent to {emailOtpEmail})</span>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-[11px]">
                    ✓ Secure verification code sent to <strong>{emailOtpEmail}</strong>.
                  </div>
                )}`;

const replacement = `<div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-[11px]">
                  ✓ A 6-digit verification code has been dispatched directly to <strong>{emailOtpEmail}</strong>. Please check your inbox or spam folder.
                </div>`;

if (content.includes(target)) {
  content = content.replace(target, replacement);
  fs.writeFileSync(path, content, 'utf8');
  console.log('SUCCESS: Email OTP hidden from UI screen');
} else {
  // Try CRLF / LF normalization
  const normalizedContent = content.replace(/\r\n/g, '\n');
  const normalizedTarget = target.replace(/\r\n/g, '\n');
  if (normalizedContent.includes(normalizedTarget)) {
    content = normalizedContent.replace(normalizedTarget, replacement);
    fs.writeFileSync(path, content, 'utf8');
    console.log('SUCCESS: Normalized & Email OTP hidden from UI screen');
  } else {
    console.error('ERROR: Target block not found');
  }
}
