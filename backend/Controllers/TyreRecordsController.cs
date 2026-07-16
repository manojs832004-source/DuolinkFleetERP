using DuolinkERP.Api.Data;
using DuolinkERP.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace DuolinkERP.Api.Controllers
{
    public class TyreRecordsController : BaseController
    {
        private readonly ApplicationDbContext _context;

        public TyreRecordsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<TyreRecord>>> GetTyreRecords()
        {
            return await _context.TyreRecords
                .Where(c => c.CompanyId == CompanyId)
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<TyreRecord>> GetTyreRecord(string id)
        {
            var tyreRecord = await _context.TyreRecords
                .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == CompanyId);

            if (tyreRecord == null)
            {
                return NotFound();
            }

            return tyreRecord;
        }

        [HttpPost]
        public async Task<ActionResult<TyreRecord>> CreateTyreRecord(TyreRecord tyreRecord)
        {
            tyreRecord.CompanyId = CompanyId;
            tyreRecord.Company = null!;
            tyreRecord.Vehicle = null!;
            
            _context.TyreRecords.Add(tyreRecord);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetTyreRecord), new { id = tyreRecord.Id }, tyreRecord);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateTyreRecord(string id, TyreRecord tyreRecord)
        {
            if (id != tyreRecord.Id)
            {
                return BadRequest();
            }

            tyreRecord.CompanyId = CompanyId;
            tyreRecord.Company = null!;
            tyreRecord.Vehicle = null!;

            _context.Entry(tyreRecord).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!TyreRecordExists(id))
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
        public async Task<IActionResult> DeleteTyreRecord(string id)
        {
            var tyreRecord = await _context.TyreRecords
                .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == CompanyId);
            
            if (tyreRecord == null)
            {
                return NotFound();
            }

            _context.TyreRecords.Remove(tyreRecord);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool TyreRecordExists(string id)
        {
            return _context.TyreRecords.Any(e => e.Id == id && e.CompanyId == CompanyId);
        }
    }
}
