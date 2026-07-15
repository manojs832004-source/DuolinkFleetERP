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
