const fs = require('fs');
const file = 'C:/Users/katla/Documents/vistara-fresh/src/components/Auth/LandingPage.jsx';
let content = fs.readFileSync(file, 'utf8');

// Add a distinct button for "Already have an account? Go to Login Page"
const targetBlock = `<div className="relative flex items-center justify-center">
            <div className="border-t border-gray-800 w-full" />
            <span className="bg-gray-900 px-3 text-[10px] text-gray-500 font-bold uppercase absolute">OR</span>
          </div>`;

const newLoginButton = `<div className="pt-2">
            <a
              href="/login"
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs py-3 px-4 rounded-2xl shadow-lg shadow-indigo-500/20 transition transform active:scale-95 text-center"
            >
              <span>🔑 Already Registered? Sign In / Login Page</span>
              <FiArrowRight size={14} />
            </a>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-gray-800 w-full" />
            <span className="bg-gray-900 px-3 text-[10px] text-gray-500 font-bold uppercase absolute">OR</span>
          </div>`;

content = content.replace(/\r\n/g, '\n');
const normTarget = targetBlock.replace(/\r\n/g, '\n');

if (content.includes(normTarget)) {
  content = content.replace(normTarget, newLoginButton);
  fs.writeFileSync(file, content, 'utf8');
  console.log('✅ Added direct Login Page button to LandingPage.jsx');
} else {
  console.log('⚠️ Target block not found in LandingPage.jsx');
}
