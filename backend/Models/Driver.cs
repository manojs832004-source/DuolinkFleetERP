using System;

namespace DuolinkERP.Api.Models
{
    public class Driver : BaseEntity
    {
public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string LicenseNumber { get; set; } = string.Empty;
        public DateTime? LicenseExpiry { get; set; }
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Status { get; set; } = "Active";
        public string? AssignedVehicleId { get; set; }

        public Company? Company { get; set; }
    }
}
