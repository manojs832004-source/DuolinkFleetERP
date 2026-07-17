using System;

namespace DuolinkERP.Api.Models
{
    public class FuelLog : BaseEntity
    {
public Guid VehicleId { get; set; }
        public DateTime Date { get; set; } = DateTime.UtcNow;
        public decimal OdometerReading { get; set; }
        public decimal LitersFilled { get; set; }
        public decimal TotalCost { get; set; }

        public Company? Company { get; set; }
        public Vehicle? Vehicle { get; set; }
    }
}
