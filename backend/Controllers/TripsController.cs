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
    public class TripsController : BaseController
    {
        private readonly ApplicationDbContext _context;

        public TripsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Trip>>> GetTrips()
        {
            return await _context.Trips
                .Where(c => c.CompanyId == CompanyId)
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Trip>> GetTrip(string id)
        {
            var trip = await _context.Trips
                .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == CompanyId);

            if (trip == null)
            {
                return NotFound();
            }

            return trip;
        }

        [HttpPost]
        public async Task<ActionResult<Trip>> CreateTrip(Trip trip)
        {
            trip.CompanyId = CompanyId;
            trip.Company = null!;
            
            _context.Trips.Add(trip);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetTrip), new { id = trip.Id }, trip);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateTrip(string id, Trip trip)
        {
            if (id != trip.Id)
            {
                return BadRequest();
            }

            trip.CompanyId = CompanyId;
            trip.Company = null!;

            _context.Entry(trip).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!TripExists(id))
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
        public async Task<IActionResult> DeleteTrip(string id)
        {
            var trip = await _context.Trips
                .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == CompanyId);
            
            if (trip == null)
            {
                return NotFound();
            }

            _context.Trips.Remove(trip);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool TripExists(string id)
        {
            return _context.Trips.Any(e => e.Id == id && e.CompanyId == CompanyId);
        }
    }
}
