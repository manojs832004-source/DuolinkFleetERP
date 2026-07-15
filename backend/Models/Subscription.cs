using System;
using System.Collections.Generic;

namespace DuolinkERP.Api.Models
{
    public class Subscription
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string Name { get; set; } = string.Empty;
        public int MaxVehicles { get; set; }
        public int MaxDrivers { get; set; }
        public int MaxOperators { get; set; }
        public int MaxUsers { get; set; }
    }
}
