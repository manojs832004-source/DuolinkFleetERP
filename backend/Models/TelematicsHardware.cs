using System;

namespace DuolinkERP.Api.Models
{
    public class TelematicsHardware : BaseEntity
    {
public Guid VehicleId { get; set; }
        public string IMEI { get; set; } = string.Empty;
        public string SimNumber { get; set; } = string.Empty;
        public string Status { get; set; } = "Active";

        public Company? Company { get; set; }
        public Vehicle? Vehicle { get; set; }
    }
}
