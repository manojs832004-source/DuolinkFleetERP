using System;

namespace DuolinkERP.Api.Models
{
    public class MaintenanceLog
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string CompanyId { get; set; } = string.Empty;
        public string AssetId { get; set; } = string.Empty;
        public string AssetType { get; set; } = "Standard";
        public string EventType { get; set; } = "Service";
        public string VendorId { get; set; } = string.Empty;
        public string Date { get; set; } = string.Empty;
        public string Status { get; set; } = "Scheduled";
        public decimal TotalCost { get; set; }
        public string Description { get; set; } = string.Empty;

        public Company? Company { get; set; }
        public Vendor? Vendor { get; set; }
    }
}
