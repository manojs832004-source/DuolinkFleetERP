using System;

namespace DuolinkERP.Api.Models
{
    public class AssetHandover : BaseEntity
    {
public Guid VehicleId { get; set; }
        public DateTime Date { get; set; } = DateTime.UtcNow;
        public string Shift { get; set; } = string.Empty;
        public string HandoverFromDriverId { get; set; } = string.Empty;
        public string HandoverToDriverId { get; set; } = string.Empty;
        public string ConditionNotes { get; set; } = string.Empty;

        public Company? Company { get; set; }
        public Vehicle? Vehicle { get; set; }
    }
}
