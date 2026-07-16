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
    public class InvoicesController : BaseController
    {
        private readonly ApplicationDbContext _context;

        public InvoicesController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Invoice>>> GetInvoices()
        {
            return await _context.Invoices
                .Where(c => c.CompanyId == CompanyId)
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Invoice>> GetInvoice(string id)
        {
            var invoice = await _context.Invoices
                .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == CompanyId);

            if (invoice == null)
            {
                return NotFound();
            }

            return invoice;
        }

        [HttpPost]
        public async Task<ActionResult<Invoice>> CreateInvoice(Invoice invoice)
        {
            invoice.CompanyId = CompanyId;
            invoice.Company = null!;
            
            _context.Invoices.Add(invoice);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetInvoice), new { id = invoice.Id }, invoice);
        }

        [HttpPut("{id}/pay")]
        public async Task<IActionResult> PayInvoice(string id)
        {
            var invoice = await _context.Invoices.FirstOrDefaultAsync(i => i.Id == id && i.CompanyId == CompanyId);
            if (invoice == null)
            {
                return NotFound();
            }

            invoice.AmountPaid = invoice.Amount;
            invoice.Status = "Paid";
            
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateInvoice(string id, Invoice invoice)
        {
            if (id != invoice.Id)
            {
                return BadRequest();
            }

            invoice.CompanyId = CompanyId;
            invoice.Company = null!;

            _context.Entry(invoice).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!InvoiceExists(id))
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
        public async Task<IActionResult> DeleteInvoice(string id)
        {
            var invoice = await _context.Invoices
                .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == CompanyId);
            
            if (invoice == null)
            {
                return NotFound();
            }

            _context.Invoices.Remove(invoice);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool InvoiceExists(string id)
        {
            return _context.Invoices.Any(e => e.Id == id && e.CompanyId == CompanyId);
        }
    }
}
