using DuolinkERP.Api.Data;
using DuolinkERP.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace DuolinkERP.Api.Controllers
{
    public class FuelLogsController : BaseController
    {
        private readonly ApplicationDbContext _context;

        public FuelLogsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<FuelLog>>> GetFuelLogs()
        {
            return await _context.FuelLogs
                .Where(c => c.CompanyId == CompanyId)
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<FuelLog>> GetFuelLog(string id)
        {
            var fuelLog = await _context.FuelLogs
                .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == CompanyId);

            if (fuelLog == null)
            {
                return NotFound();
            }

            return fuelLog;
        }

        [HttpPost]
        public async Task<ActionResult<FuelLog>> CreateFuelLog(FuelLog fuelLog)
        {
            fuelLog.CompanyId = CompanyId;
            fuelLog.Company = null!;
            fuelLog.Vehicle = null!;
            
            _context.FuelLogs.Add(fuelLog);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetFuelLog), new { id = fuelLog.Id }, fuelLog);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateFuelLog(string id, FuelLog fuelLog)
        {
            if (id != fuelLog.Id)
            {
                return BadRequest();
            }

            fuelLog.CompanyId = CompanyId;
            fuelLog.Company = null!;
            fuelLog.Vehicle = null!;

            _context.Entry(fuelLog).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!FuelLogExists(id))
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
        public async Task<IActionResult> DeleteFuelLog(string id)
        {
            var fuelLog = await _context.FuelLogs
                .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == CompanyId);
            
            if (fuelLog == null)
            {
                return NotFound();
            }

            _context.FuelLogs.Remove(fuelLog);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool FuelLogExists(string id)
        {
            return _context.FuelLogs.Any(e => e.Id == id && e.CompanyId == CompanyId);
        }
    }
}
