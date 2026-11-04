const fs = require('fs');
const file = 'C:/Users/katla/Documents/vistara-fresh/src/components/Auth/LandingPage.jsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Remove WhatsApp button, leave only SMS button
const targetButtons = `<div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleSendWhatsAppOTP}
                    className="w-full bg-[#25D366] hover:bg-[#1ebd5b] disabled:opacity-50 text-white font-bold py-2.5 px-3 rounded-xl transition shadow flex items-center justify-center gap-1.5"
                  >
                    <span>📲 Send via WhatsApp</span>
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleSendOTP}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-2.5 px-3 rounded-xl transition shadow flex items-center justify-center gap-1.5"
                  >
                    <span>💬 Send via SMS</span>
                  </button>
                </div>`;

const newButton = `<div className="pt-1">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleSendOTP}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-2.5 px-3 rounded-xl transition shadow flex items-center justify-center gap-1.5"
                  >
                    <span>💬 Send 6-Digit SMS OTP</span>
                  </button>
                </div>`;

// 2. Remove WhatsApp open link
const targetWhatsappUrl = `{phoneWhatsappUrl && (
                  <a
                    href={phoneWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-[#25D366] hover:bg-[#1ebd5b] text-white font-bold py-2 px-3 rounded-xl transition shadow flex items-center justify-center gap-2 text-center"
                  >
                    <span>📲 Tap to View Code in WhatsApp</span>
                    <FiArrowRight size={14} />
                  </a>
                )}`;

// Normalize CRLF
content = content.replace(/\r\n/g, '\n');
const normButtons = targetButtons.replace(/\r\n/g, '\n');
const normWhatsappUrl = targetWhatsappUrl.replace(/\r\n/g, '\n');

if (content.includes(normButtons)) {
  content = content.replace(normButtons, newButton);
  console.log('✅ Replaced WhatsApp button with clean SMS button');
} else {
  console.log('⚠️ Target buttons not found');
}

if (content.includes(normWhatsappUrl)) {
  content = content.replace(normWhatsappUrl, '');
  console.log('✅ Removed WhatsApp open link');
} else {
  console.log('⚠️ WhatsApp link not found');
}

fs.writeFileSync(file, content, 'utf8');
