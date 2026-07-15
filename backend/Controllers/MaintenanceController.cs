using DuolinkERP.Api.DTOs;
using DuolinkERP.Api.Services;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;

namespace DuolinkERP.Api.Controllers
{
    public class MaintenanceController : BaseController
    {
        private readonly IMaintenanceService _maintenanceService;

        public MaintenanceController(IMaintenanceService maintenanceService)
        {
            _maintenanceService = maintenanceService;
        }

        [HttpPost("complete")]
        public async Task<IActionResult> CompleteMaintenance([FromBody] UpdateMaintenanceStatusDto dto)
        {
            if (dto == null || string.IsNullOrWhiteSpace(dto.MaintenanceLogId))
            {
                return BadRequest();
            }

            var success = await _maintenanceService.CompleteMaintenanceEventAsync(dto.MaintenanceLogId, CompanyId);

            if (!success)
            {
                return NotFound();
            }

            return Ok();
        }
    }
}
