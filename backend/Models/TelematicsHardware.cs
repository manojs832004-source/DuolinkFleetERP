using System;

namespace DuolinkERP.Api.Models
{
    public class TelematicsHardware
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string CompanyId { get; set; } = string.Empty;
        public string VehicleId { get; set; } = string.Empty;
        public string IMEI { get; set; } = string.Empty;
        public string SimNumber { get; set; } = string.Empty;
        public string Status { get; set; } = "Active";

        public Company? Company { get; set; }
        public Vehicle? Vehicle { get; set; }
    }
}
