using System;

namespace DuolinkERP.Api.Models
{
    public class Expense
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string CompanyId { get; set; } = string.Empty;
        public string Date { get; set; } = string.Empty;
        public string SubmittedBy { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string Status { get; set; } = "Pending";

        public Company? Company { get; set; }
    }
}
