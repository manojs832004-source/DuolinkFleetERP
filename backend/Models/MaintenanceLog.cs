using System;

namespace DuolinkERP.Api.Models
{
    public class MaintenanceLog : BaseEntity
    {
public string AssetId { get; set; } = string.Empty;
        public string AssetType { get; set; } = "Standard";
        public string EventType { get; set; } = "Service";
        public Guid VendorId { get; set; }
        public string Date { get; set; } = string.Empty;
        public string Status { get; set; } = "Scheduled";
        public decimal TotalCost { get; set; }
        public string Description { get; set; } = string.Empty;

        public Company? Company { get; set; }
        public Vendor? Vendor { get; set; }
    }
}
