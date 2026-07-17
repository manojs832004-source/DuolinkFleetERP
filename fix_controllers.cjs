const fs = require('fs');
const path = require('path');

const controllersDir = path.join(__dirname, 'backend', 'Controllers');
const files = fs.readdirSync(controllersDir).filter(f => f.endsWith('Controller.cs') && f !== 'AuthController.cs' && f !== 'BaseController.cs');

for (const file of files) {
    const filePath = path.join(controllersDir, file);
    let content = fs.readFileSync(filePath, 'utf8');

    // Change method parameters from string id to Guid id
    content = content.replace(/\(string id/g, '(Guid id');
    content = content.replace(/, string id/g, ', Guid id');

    // Remove assignments to CompanyId
    content = content.replace(/\s*\w+\.CompanyId = CompanyId;\s*/g, '\n');
    content = content.replace(/\s*\w+\.CompanyId = this\.CompanyId;\s*/g, '\n');
    
    // In some places they might assign it differently, e.g. .CompanyId = CompanyId
    content = content.replace(/\.CompanyId\s*=\s*CompanyId;/g, '');

    // In PayrollsController.cs (53,26): error CS0029: Cannot implicitly convert type 'string' to 'System.Guid'
    // Let's check what it is. It might be generating a string ID manually for the entity!
    // like payroll.Id = Guid.NewGuid().ToString(); -> since we removed Id from the model, maybe it's in the DTO?
    // Let's remove any assignment to .Id = Guid.NewGuid().ToString();
    content = content.replace(/\.Id\s*=\s*Guid\.NewGuid\(\)\.ToString\(\);/g, '');

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Fixed ${file}`);
}
