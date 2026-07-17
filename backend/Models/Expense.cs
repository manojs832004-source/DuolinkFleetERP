using System;

namespace DuolinkERP.Api.Models
{
    public class Expense : BaseEntity
    {
public string Date { get; set; } = string.Empty;
        public string SubmittedBy { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string Status { get; set; } = "Pending";

        public Company? Company { get; set; }
    }
}
