const fs = require('fs');
const file = 'C:/Users/katla/Documents/vistara-fresh/src/components/Feed/Feed.jsx';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(
  '<img src={user.profilePicture} alt="Avatar" className="w-full h-full object-cover" />',
  '<img src={user?.profilePicture || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"} alt="Avatar" className="w-full h-full object-cover" />'
);

fs.writeFileSync(file, content, 'utf8');
console.log('✅ Safely patched user.profilePicture in Feed.jsx');
