using System;

namespace DuolinkERP.Api.Models
{
    public class Trip
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string CompanyId { get; set; } = string.Empty;
        public string TripId { get; set; } = string.Empty;
        public string? CustomerId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string AssignedVehicle { get; set; } = string.Empty;
        public string AssignedDriver { get; set; } = string.Empty;
        public string Status { get; set; } = "Assigned";
        public string DateOfExecution { get; set; } = string.Empty;

        public Company? Company { get; set; }
    }
}
