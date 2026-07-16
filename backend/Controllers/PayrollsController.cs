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

            var completedTrips = await _context.Trips
                .Where(t => t.CompanyId == CompanyId && t.Status == "Completed")
                .ToListAsync();

            var estimates = new List<Payroll>();

            foreach (var driver in drivers)
            {
                var driverName = $"{driver.FirstName} {driver.LastName}";
                var driverTripsCount = completedTrips.Count(t => t.AssignedDriver == driverName);
                
                decimal baseSalary = 3000m;
                decimal tripBonus = driverTripsCount * 50m;
                decimal netPay = baseSalary + tripBonus;

                estimates.Add(new Payroll
                {
                    Id = $"est-{driver.Id}",
                    CompanyId = CompanyId,
                    EmployeeName = driverName,
                    Role = "Driver",
                    BaseSalary = baseSalary,
                    Advances = tripBonus,
                    Deductions = 0m,
                    NetPay = netPay
                });
            }

            return estimates;
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Payroll>> GetPayroll(string id)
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
            payroll.CompanyId = CompanyId;
            payroll.Company = null!;
            
            _context.Payrolls.Add(payroll);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetPayroll), new { id = payroll.Id }, payroll);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdatePayroll(string id, Payroll payroll)
        {
            if (id != payroll.Id)
            {
                return BadRequest();
            }

            payroll.CompanyId = CompanyId;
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
        public async Task<IActionResult> DeletePayroll(string id)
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

        private bool PayrollExists(string id)
        {
            return _context.Payrolls.Any(e => e.Id == id && e.CompanyId == CompanyId);
        }
    }
}
