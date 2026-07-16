using System;

namespace DuolinkERP.Api.Models
{
    public class Vehicle
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string CompanyId { get; set; } = string.Empty;
        public string VehicleType { get; set; } = string.Empty;
        public string Make { get; set; } = string.Empty;
        public string Model { get; set; } = string.Empty;
        public string VehicleNumber { get; set; } = string.Empty;
        public string Status { get; set; } = "Available";
        
        public DateTime? RcExpiry { get; set; }
        public DateTime? InsuranceExpiry { get; set; }
        public DateTime? FcExpiry { get; set; }
        public DateTime? PermitExpiry { get; set; }
        public DateTime? PollutionExpiry { get; set; }
        
        public string AssignedDriver { get; set; } = string.Empty;

        public Company? Company { get; set; }
    }
}
