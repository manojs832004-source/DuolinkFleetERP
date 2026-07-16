using System;

namespace DuolinkERP.Api.Models
{
    public class FuelLog
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string CompanyId { get; set; } = string.Empty;
        public string VehicleId { get; set; } = string.Empty;
        public DateTime Date { get; set; } = DateTime.UtcNow;
        public decimal OdometerReading { get; set; }
        public decimal LitersFilled { get; set; }
        public decimal TotalCost { get; set; }

        public Company? Company { get; set; }
        public Vehicle? Vehicle { get; set; }
    }
}
