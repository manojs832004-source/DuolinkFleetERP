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

            var strategy = _context.Database.CreateExecutionStrategy();

            return await strategy.ExecuteAsync<IActionResult>(async () =>
            {
                using var transaction = await _context.Database.BeginTransactionAsync();

                try
                {
                    var existingTrip = await _context.Trips.FirstOrDefaultAsync(t => t.Id == id && t.CompanyId == CompanyId);
                    if (existingTrip == null)
                    {
                        return NotFound();
                    }

                    bool newlyCompleted = existingTrip.Status != "Completed" && trip.Status == "Completed";

                    existingTrip.TripId = trip.TripId;
                    existingTrip.CustomerId = trip.CustomerId;
                    existingTrip.CustomerName = trip.CustomerName;
                    existingTrip.AssignedVehicle = trip.AssignedVehicle;
                    existingTrip.AssignedDriver = trip.AssignedDriver;
                    existingTrip.Status = trip.Status;
                    existingTrip.DateOfExecution = trip.DateOfExecution;

                    if (newlyCompleted)
                    {
                        decimal baseAmount = 500m;
                        decimal taxAmount = baseAmount * 0.18m;
                        decimal totalAmount = baseAmount + taxAmount;

                        var invoice = new Invoice
                        {
                            CompanyId = CompanyId,
                            CustomerName = existingTrip.CustomerName,
                            InvoiceDate = DateTime.UtcNow.ToString("yyyy-MM-dd"),
                            DueDate = DateTime.UtcNow.AddDays(30).ToString("yyyy-MM-dd"),
                            Amount = totalAmount,
                            AmountPaid = 0m,
                            Status = "Draft"
                        };

                        await _context.Invoices.AddAsync(invoice);
                    }

                    await _context.SaveChangesAsync();
                    await transaction.CommitAsync();

                    return NoContent();
                }
                catch
                {
                    await transaction.RollbackAsync();
                    throw;
                }
            });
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
