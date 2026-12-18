const fs = require('node:fs');
fs.cpSync('web','public',{recursive:true});
const file = 'Bhumi-Sathi.apk';
if (fs.existsSync(file)) fs.copyFileSync(file, 'public/' + file);
else if (process.argv.includes("--release")) throw Error("Signed Bhumi-Sathi.apk is required to publish");
