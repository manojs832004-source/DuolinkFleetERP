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
    public class OperatorsController : BaseController
    {
        private readonly ApplicationDbContext _context;

        public OperatorsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Operator>>> GetOperators()
        {
            return await _context.Operators
                .Where(c => c.CompanyId == CompanyId)
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Operator>> GetOperator(Guid id)
        {
            var op = await _context.Operators
                .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == CompanyId);

            if (op == null)
            {
                return NotFound();
            }

            return op;
        }

        [HttpPost]
        public async Task<ActionResult<Operator>> CreateOperator(Operator op)
        {
op.Company = null!;
            
            _context.Operators.Add(op);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetOperator), new { id = op.Id }, op);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateOperator(Guid id, Operator op)
        {
            if (id != op.Id)
            {
                return BadRequest();
            }
op.Company = null!;

            _context.Entry(op).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!OperatorExists(id))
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
        public async Task<IActionResult> DeleteOperator(Guid id)
        {
            var op = await _context.Operators
                .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == CompanyId);
            
            if (op == null)
            {
                return NotFound();
            }

            _context.Operators.Remove(op);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool OperatorExists(Guid id)
        {
            return _context.Operators.Any(e => e.Id == id && e.CompanyId == CompanyId);
        }
    }
}
