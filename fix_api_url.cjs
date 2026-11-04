const fs = require('fs');
const file = 'C:/Users/katla/Documents/vistara-fresh/src/components/Auth/LandingPage.jsx';
let content = fs.readFileSync(file, 'utf8');

// Ensure baseURL handles port 5000 directly to avoid any proxy drop
content = content.replace(/axios\.post\('\/api\//g, "axios.post('http://localhost:5000/api/");
fs.writeFileSync(file, content, 'utf8');
console.log('✅ Updated API endpoints to full backend URL');
