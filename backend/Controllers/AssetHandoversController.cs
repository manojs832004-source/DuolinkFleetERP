using DuolinkERP.Api.Data;
using DuolinkERP.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace DuolinkERP.Api.Controllers
{
    public class AssetHandoversController : BaseController
    {
        private readonly ApplicationDbContext _context;

        public AssetHandoversController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<AssetHandover>>> GetAssetHandovers()
        {
            return await _context.AssetHandovers
                .Where(c => c.CompanyId == CompanyId)
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<AssetHandover>> GetAssetHandover(string id)
        {
            var assetHandover = await _context.AssetHandovers
                .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == CompanyId);

            if (assetHandover == null)
            {
                return NotFound();
            }

            return assetHandover;
        }

        [HttpPost]
        public async Task<ActionResult<AssetHandover>> CreateAssetHandover(AssetHandover assetHandover)
        {
            assetHandover.CompanyId = CompanyId;
            assetHandover.Company = null!;
            assetHandover.Vehicle = null!;
            
            _context.AssetHandovers.Add(assetHandover);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetAssetHandover), new { id = assetHandover.Id }, assetHandover);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateAssetHandover(string id, AssetHandover assetHandover)
        {
            if (id != assetHandover.Id)
            {
                return BadRequest();
            }

            assetHandover.CompanyId = CompanyId;
            assetHandover.Company = null!;
            assetHandover.Vehicle = null!;

            _context.Entry(assetHandover).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!AssetHandoverExists(id))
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
        public async Task<IActionResult> DeleteAssetHandover(string id)
        {
            var assetHandover = await _context.AssetHandovers
                .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == CompanyId);
            
            if (assetHandover == null)
            {
                return NotFound();
            }

            _context.AssetHandovers.Remove(assetHandover);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool AssetHandoverExists(string id)
        {
            return _context.AssetHandovers.Any(e => e.Id == id && e.CompanyId == CompanyId);
        }
    }
}
