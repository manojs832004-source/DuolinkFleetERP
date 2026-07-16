using System;

namespace DuolinkERP.Api.Models
{
    public class TyreRecord
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string CompanyId { get; set; } = string.Empty;
        public string VehicleId { get; set; } = string.Empty;
        public string AxlePosition { get; set; } = string.Empty;
        public decimal TreadDepth { get; set; }
        public DateTime InstallationDate { get; set; }

        public Company? Company { get; set; }
        public Vehicle? Vehicle { get; set; }
    }
}
