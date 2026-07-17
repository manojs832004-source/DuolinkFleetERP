using DuolinkERP.Api.Data;
using DuolinkERP.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading.Tasks;

namespace DuolinkERP.Api.Controllers
{
    public class MaintenanceController : BaseController
    {
        private readonly ApplicationDbContext _context;

        public MaintenanceController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateMaintenanceStatus(Guid id, [FromBody] string status)
        {
            if (status == "Completed")
            {
                var strategy = _context.Database.CreateExecutionStrategy();
                return await strategy.ExecuteAsync<IActionResult>(async () =>
                {
                    using var transaction = await _context.Database.BeginTransactionAsync();
                    try
                    {
                        var log = await _context.MaintenanceLogs.FirstOrDefaultAsync(l => l.Id == id);

                        if (log == null)
                        {
                            return NotFound();
                        }

                        log.Status = status;
                        log.UpdatedAt = DateTime.UtcNow;

                        var expense = new Expense
                        {
                            Amount = log.TotalCost,
                            SubmittedBy = log.VendorId.ToString(),
                            Category = "Repairs",
                            Status = "Pending",
                            Date = DateTime.UtcNow.ToString("yyyy-MM-dd"),
                            CompanyId = log.CompanyId
                        };

                        _context.Expenses.Add(expense);
                        await _context.SaveChangesAsync();
                        await transaction.CommitAsync();

                        return Ok();
                    }
                    catch (Exception ex)
                    {
                        Console.WriteLine($"ERROR in UpdateMaintenanceStatus: {ex}");
                        await transaction.RollbackAsync();
                        return StatusCode(500, ex.Message);
                    }
                });
            }

            return BadRequest();
        }
    }
}
