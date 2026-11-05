const fs = require('fs');
const file = 'C:/Users/katla/Documents/vistara-fresh/src/components/Feed/HomePage.jsx';
let content = fs.readFileSync(file, 'utf8');

// Safeguard against undefined user
content = content.replace(/user\?.name \? user.name.charAt\(0\).toUpperCase\(\) : 'U'/g, "(user?.name ? user.name.charAt(0).toUpperCase() : 'U')");

fs.writeFileSync(file, content, 'utf8');
console.log('HomePage safe-checked');
