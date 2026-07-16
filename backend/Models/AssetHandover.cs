using System;

namespace DuolinkERP.Api.Models
{
    public class AssetHandover
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string CompanyId { get; set; } = string.Empty;
        public string VehicleId { get; set; } = string.Empty;
        public DateTime Date { get; set; } = DateTime.UtcNow;
        public string Shift { get; set; } = string.Empty;
        public string HandoverFromDriverId { get; set; } = string.Empty;
        public string HandoverToDriverId { get; set; } = string.Empty;
        public string ConditionNotes { get; set; } = string.Empty;

        public Company? Company { get; set; }
        public Vehicle? Vehicle { get; set; }
    }
}
