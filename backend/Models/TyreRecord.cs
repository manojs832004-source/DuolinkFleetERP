using System;

namespace DuolinkERP.Api.Models
{
    public class TyreRecord : BaseEntity
    {
public Guid VehicleId { get; set; }
        public string AxlePosition { get; set; } = string.Empty;
        public decimal TreadDepth { get; set; }
        public DateTime InstallationDate { get; set; }

        public Company? Company { get; set; }
        public Vehicle? Vehicle { get; set; }
    }
}
