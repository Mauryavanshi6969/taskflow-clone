const fs = require('fs');
const files = ['src/layouts/DashboardLayout.jsx', 'src/pages/Tasks.jsx', 'src/pages/Projects.jsx'];
files.forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  // Replace escaped backticks with actual backticks
  content = content.replace(/\\`/g, '`');
  // Replace escaped dollar signs with actual dollar signs
  content = content.replace(/\\\$/g, '$');
  fs.writeFileSync(f, content);
});
console.log('Fixed files');
