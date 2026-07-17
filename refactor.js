const fs = require('fs');
const path = require('path');

const modelsDir = path.join(__dirname, 'backend', 'Models');
const filesToRefactor = [
    'Vehicle.cs', 'Driver.cs', 'Operator.cs', 'Vendor.cs', 'MaintenanceLog.cs', 
    'Expense.cs', 'FuelLog.cs', 'TyreRecord.cs', 'TelematicsHardware.cs', 
    'AssetHandover.cs', 'Customer.cs', 'Trip.cs', 'Payroll.cs', 'Invoice.cs', 'Document.cs'
];

for (const file of filesToRefactor) {
    const filePath = path.join(modelsDir, file);
    if (!fs.existsSync(filePath)) {
        console.warn(`File not found: ${filePath}`);
        continue;
    }

    let content = fs.readFileSync(filePath, 'utf8');

    // Remove old Id and CompanyId
    content = content.replace(/\s*public string Id \{ get; set; \} = Guid\.NewGuid\(\)\.ToString\(\);\s*/g, '\n');
    content = content.replace(/\s*public string CompanyId \{ get; set; \} = string\.Empty;\s*/g, '\n');
    
    // Some might have just public string Id { get; set; }
    content = content.replace(/\s*public string Id \{ get; set; \}.*?\n/g, '\n');
    content = content.replace(/\s*public string CompanyId \{ get; set; \}.*?\n/g, '\n');

    // Also remove comments if the user requested
    content = content.replace(/\/\/.*$/gm, '');

    // Add inheritance
    const classNameMatch = content.match(/public class (\w+)/);
    if (classNameMatch) {
        const className = classNameMatch[1];
        // Ensure it doesn't already inherit
        if (!content.includes(`public class ${className} : BaseEntity`)) {
            content = content.replace(`public class ${className}`, `public class ${className} : BaseEntity`);
        }
    }

    // Replace foreign keys referencing IDs
    content = content.replace(/public string (VehicleId|DriverId|OperatorId|VendorId|TripId|CustomerId) \{ get; set; \} = string\.Empty;/g, 'public Guid $1 { get; set; }');
    content = content.replace(/public string (VehicleId|DriverId|OperatorId|VendorId|TripId|CustomerId) \{ get; set; \}/g, 'public Guid $1 { get; set; }');

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Refactored ${file}`);
}
