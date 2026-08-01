using System;
using System.Collections.Generic;

namespace DuolinkERP.Api.Models
{
    public class Customer : BaseEntity
    {
        public string Name { get; set; } = string.Empty;
        public string GstNumber { get; set; } = string.Empty;
        public string? ContactPerson { get; set; }
        public string? ContactPhone { get; set; }
        public string? ContactEmail { get; set; }
        public string? BillingAddress { get; set; }
        public int PaymentTermsDays { get; set; } = 30;
        public string Status { get; set; } = "Active";

        public Company? Company { get; set; }
        public ICollection<CustomerContract> Contracts { get; set; } = new List<CustomerContract>();
    }
}
