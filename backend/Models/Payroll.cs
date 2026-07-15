using System;

namespace DuolinkERP.Api.Models
{
    public class Payroll
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string CompanyId { get; set; } = string.Empty;
        public string EmployeeName { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public decimal BaseSalary { get; set; }
        public decimal Advances { get; set; }
        public decimal Deductions { get; set; }
        public decimal NetPay { get; set; }

        public Company? Company { get; set; }
    }
}
