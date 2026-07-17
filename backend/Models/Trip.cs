using System;

namespace DuolinkERP.Api.Models
{
    public class Trip : BaseEntity
    {
public Guid TripId { get; set; }
        public string? CustomerId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string AssignedVehicle { get; set; } = string.Empty;
        public string AssignedDriver { get; set; } = string.Empty;
        public string Status { get; set; } = "Assigned";
        public string DateOfExecution { get; set; } = string.Empty;

        public Company? Company { get; set; }
    }
}
