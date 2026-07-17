using System;
using System.Threading.Tasks;

namespace DuolinkERP.Api.DTOs
{
    public class UpdateMaintenanceStatusDto
    {
        public Guid MaintenanceLogId { get; set; }
        public string Status { get; set; } = string.Empty;
    }
}
