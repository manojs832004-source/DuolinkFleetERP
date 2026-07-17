using System;

namespace DuolinkERP.Api.Models
{
    public class Customer : BaseEntity
    {
public string CustomerName { get; set; } = string.Empty;
        public string? GstNumber { get; set; }
        public string? ContactPerson { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string AccountStatus { get; set; } = "Active";

        public Company? Company { get; set; }
    }
}
