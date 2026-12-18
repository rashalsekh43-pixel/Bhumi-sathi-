const fs = require('node:fs');
fs.cpSync('web','public',{recursive:true});
const file = 'Bhumi-Sathi.apk';
if (fs.existsSync(file)) fs.copyFileSync(file, 'public/' + file);
