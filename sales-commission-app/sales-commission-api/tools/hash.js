// tools/hash.js
const bcrypt = require('bcryptjs');
const password = process.argv[2] || 'ChangeMe123!';
(async () => {
  const hash = await bcrypt.hash(password, 10);
  console.log('Password:', password);
  console.log('Hash:', hash);
})();
