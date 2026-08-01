using System;

namespace DuolinkERP.Api.Models
{
    public class CustomerContract : BaseEntity
    {
        public Guid CustomerId { get; set; }
        public string BillingModel { get; set; } = "FlatPerTrip";
        public decimal BaseRate { get; set; }
        public decimal MinimumBillingAmount { get; set; }
        public DateTime EffectiveFrom { get; set; }
        public DateTime? EffectiveTo { get; set; }
        public string? Notes { get; set; }

        public Customer? Customer { get; set; }
        public Company? Company { get; set; }
    }
}
