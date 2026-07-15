using System;

namespace DuolinkERP.Api.Models
{
    public class Customer
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string CompanyId { get; set; } = string.Empty;
        public string CustomerName { get; set; } = string.Empty;
        public string? GstNumber { get; set; }
        public string? ContactPerson { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string AccountStatus { get; set; } = "Active";

        public Company? Company { get; set; }
    }
}
