using DuolinkERP.Api.Data;
using DuolinkERP.Api.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Threading.Tasks;

namespace DuolinkERP.Api.Services
{
    public interface IMaintenanceService
    {
        Task<bool> CompleteMaintenanceEventAsync(Guid maintenanceLogId, string companyId);
    }

    public class MaintenanceService : IMaintenanceService
    {
        private readonly ApplicationDbContext _context;

        public MaintenanceService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> CompleteMaintenanceEventAsync(Guid maintenanceLogId, string companyId)
        {
            var strategy = _context.Database.CreateExecutionStrategy();
            
            return await strategy.ExecuteAsync(async () =>
            {
                using var transaction = await _context.Database.BeginTransactionAsync();

                try
                {
                    var log = await _context.MaintenanceLogs
                        .Include(l => l.Vendor)
                        .FirstOrDefaultAsync(l => l.Id == maintenanceLogId && l.CompanyId == companyId);

                    if (log == null)
                    {
                        return false;
                    }

                    log.Status = "Completed";

                    var expense = new Expense
                    {
                        CompanyId = companyId,
                        Amount = log.TotalCost,
                        SubmittedBy = log.Vendor != null ? log.Vendor.Name : log.VendorId.ToString(),
                        Category = "Repairs",
                        Status = "Pending",
                        Date = DateTime.UtcNow.ToString("yyyy-MM-dd")
                    };

                    await _context.Expenses.AddAsync(expense);
                    await _context.SaveChangesAsync();
                    await transaction.CommitAsync();

                    return true;
                }
                catch
                {
                    await transaction.RollbackAsync();
                    throw;
                }
            });
        }
    }
}
