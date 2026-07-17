const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'backend', 'Controllers', 'PayrollsController.cs');
let content = fs.readFileSync(filePath, 'utf8');

content = content.replace(/\(string id/g, '(Guid id');
content = content.replace(/, string id/g, ', Guid id');
content = content.replace(/\s*\w+\.CompanyId = CompanyId;\s*/g, '\n');
content = content.replace(/\s*\w+\.CompanyId = this\.CompanyId;\s*/g, '\n');
content = content.replace(/\.CompanyId\s*=\s*CompanyId;/g, '');
content = content.replace(/\s*Id = \$\"est-\{driver\.Id\}\",/g, '');

fs.writeFileSync(filePath, content, 'utf8');
console.log('Fixed PayrollsController.cs');
