using DuolinkERP.Api.Data;
using DuolinkERP.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace DuolinkERP.Api.Controllers
{
    public class TelematicsHardwareController : BaseController
    {
        private readonly ApplicationDbContext _context;

        public TelematicsHardwareController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<TelematicsHardware>>> GetTelematicsHardwares()
        {
            return await _context.TelematicsHardwares
                .Where(c => c.CompanyId == CompanyId)
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<TelematicsHardware>> GetTelematicsHardware(string id)
        {
            var telematicsHardware = await _context.TelematicsHardwares
                .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == CompanyId);

            if (telematicsHardware == null)
            {
                return NotFound();
            }

            return telematicsHardware;
        }

        [HttpPost]
        public async Task<ActionResult<TelematicsHardware>> CreateTelematicsHardware(TelematicsHardware telematicsHardware)
        {
            telematicsHardware.CompanyId = CompanyId;
            telematicsHardware.Company = null!;
            telematicsHardware.Vehicle = null!;
            
            _context.TelematicsHardwares.Add(telematicsHardware);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetTelematicsHardware), new { id = telematicsHardware.Id }, telematicsHardware);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateTelematicsHardware(string id, TelematicsHardware telematicsHardware)
        {
            if (id != telematicsHardware.Id)
            {
                return BadRequest();
            }

            telematicsHardware.CompanyId = CompanyId;
            telematicsHardware.Company = null!;
            telematicsHardware.Vehicle = null!;

            _context.Entry(telematicsHardware).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!TelematicsHardwareExists(id))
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
        public async Task<IActionResult> DeleteTelematicsHardware(string id)
        {
            var telematicsHardware = await _context.TelematicsHardwares
                .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == CompanyId);
            
            if (telematicsHardware == null)
            {
                return NotFound();
            }

            _context.TelematicsHardwares.Remove(telematicsHardware);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool TelematicsHardwareExists(string id)
        {
            return _context.TelematicsHardwares.Any(e => e.Id == id && e.CompanyId == CompanyId);
        }
    }
}
