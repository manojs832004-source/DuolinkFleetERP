using System.Threading.Tasks;

namespace DuolinkERP.Api.DTOs
{
    public class UpdateMaintenanceStatusDto
    {
        public string MaintenanceLogId { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
    }
}
