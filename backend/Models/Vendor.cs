using System;

namespace DuolinkERP.Api.Models
{
    public class Vendor : BaseEntity
    {
public string Name { get; set; } = string.Empty;
        public string GstNumber { get; set; } = string.Empty;
        public string ContactPhone { get; set; } = string.Empty;
        public string ContactEmail { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;

        public Company? Company { get; set; }
    }
}
