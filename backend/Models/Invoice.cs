using System;

namespace DuolinkERP.Api.Models
{
    public class Invoice : BaseEntity
    {
public string CustomerName { get; set; } = string.Empty;
        public string InvoiceDate { get; set; } = string.Empty;
        public string DueDate { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public decimal AmountPaid { get; set; }
        public string Status { get; set; } = "Outstanding";

        public Company? Company { get; set; }
    }
}
