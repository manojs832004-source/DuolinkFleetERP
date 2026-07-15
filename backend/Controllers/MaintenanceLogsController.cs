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
    public class MaintenanceLogsController : BaseController
    {
        private readonly ApplicationDbContext _context;

        public MaintenanceLogsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<MaintenanceLog>>> GetMaintenanceLogs()
        {
            return await _context.MaintenanceLogs
                .Where(c => c.CompanyId == CompanyId)
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<MaintenanceLog>> GetMaintenanceLog(string id)
        {
            var log = await _context.MaintenanceLogs
                .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == CompanyId);

            if (log == null)
            {
                return NotFound();
            }

            return log;
        }

        [HttpPost]
        public async Task<ActionResult<MaintenanceLog>> CreateMaintenanceLog(MaintenanceLog log)
        {
            log.CompanyId = CompanyId;
            log.Company = null!;
            
            _context.MaintenanceLogs.Add(log);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetMaintenanceLog), new { id = log.Id }, log);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateMaintenanceLog(string id, MaintenanceLog log)
        {
            if (id != log.Id)
            {
                return BadRequest();
            }

            log.CompanyId = CompanyId;
            log.Company = null!;

            _context.Entry(log).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!MaintenanceLogExists(id))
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
        public async Task<IActionResult> DeleteMaintenanceLog(string id)
        {
            var log = await _context.MaintenanceLogs
                .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == CompanyId);
            
            if (log == null)
            {
                return NotFound();
            }

            _context.MaintenanceLogs.Remove(log);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool MaintenanceLogExists(string id)
        {
            return _context.MaintenanceLogs.Any(e => e.Id == id && e.CompanyId == CompanyId);
        }
    }
}
