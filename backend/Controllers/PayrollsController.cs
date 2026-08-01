using DuolinkERP.Api.Data;
using DuolinkERP.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace DuolinkERP.Api.Controllers
{
    public class PayrollsController : BaseController
    {
        private readonly ApplicationDbContext _context;

        public PayrollsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Payroll>>> GetPayrolls()
        {
            return await _context.Payrolls
                .Where(c => c.CompanyId == CompanyId)
                .ToListAsync();
        }

        [HttpGet("estimate")]
        public async Task<ActionResult<IEnumerable<Payroll>>> GetPayrollEstimate()
        {
            var drivers = await _context.Drivers
                .Where(d => d.CompanyId == CompanyId && d.Status == "Active")
                .ToListAsync();

            var allTrips = await _context.Trips
                .Where(t => t.CompanyId == CompanyId)
                .ToListAsync();

            var estimates = new List<Payroll>();

            foreach (var driver in drivers)
            {
                var driverName = $"{driver.FirstName} {driver.LastName}";
                var driverCompletedTripsCount = allTrips.Count(t => t.AssignedDriver == driverName && t.Status == "Completed");
                var driverCancelledTripsCount = allTrips.Count(t => t.AssignedDriver == driverName && t.Status == "Cancelled");
                
                decimal baseSalary = 3000m;
                decimal tripBonus = driverCompletedTripsCount * 50m;
                decimal deductions = driverCancelledTripsCount * 20m;
                decimal netPay = baseSalary + tripBonus - deductions;

                estimates.Add(new Payroll
                {
                    CompanyId = CompanyId,
                    EmployeeName = driverName,
                    Role = "Driver",
                    BaseSalary = baseSalary,
                    Advances = tripBonus,
                    Deductions = deductions,
                    NetPay = netPay
                });
            }

            return estimates;
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Payroll>> GetPayroll(Guid id)
        {
            var payroll = await _context.Payrolls
                .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == CompanyId);

            if (payroll == null)
            {
                return NotFound();
            }

            return payroll;
        }

        [HttpPost]
        public async Task<ActionResult<Payroll>> CreatePayroll(Payroll payroll)
        {
payroll.Company = null!;
            
            _context.Payrolls.Add(payroll);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetPayroll), new { id = payroll.Id }, payroll);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdatePayroll(Guid id, Payroll payroll)
        {
            if (id != payroll.Id)
            {
                return BadRequest();
            }
payroll.Company = null!;

            _context.Entry(payroll).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!PayrollExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePayroll(Guid id)
        {
            var payroll = await _context.Payrolls
                .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == CompanyId);
            
            if (payroll == null)
            {
                return NotFound();
            }

            _context.Payrolls.Remove(payroll);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool PayrollExists(Guid id)
        {
            return _context.Payrolls.Any(e => e.Id == id && e.CompanyId == CompanyId);
        }
    }
}
