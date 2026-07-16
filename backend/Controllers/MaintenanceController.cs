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
                return BadRequest("Invalid DTO");
            }

            try
            {
                var success = await _maintenanceService.CompleteMaintenanceEventAsync(dto.MaintenanceLogId, CompanyId);

                if (!success)
                {
                    return NotFound("Maintenance log not found.");
                }

                return Ok();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Error = ex.Message, StackTrace = ex.StackTrace, InnerException = ex.InnerException?.Message });
            }
        }
    }
}
