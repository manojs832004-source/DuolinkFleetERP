using DuolinkERP.Api.Data;
using DuolinkERP.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DuolinkERP.Api.Controllers
{
    public class ExpensesController : BaseController
    {
        private readonly ApplicationDbContext _context;

        public ExpensesController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Expense>>> GetExpenses()
        {
            return await _context.Expenses.ToListAsync();
        }

        [HttpPost]
        public async Task<ActionResult<Expense>> CreateExpense(Expense expense)
        {
            _context.Expenses.Add(expense);
            await _context.SaveChangesAsync();
            return Ok(expense);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateExpense(Guid id, Expense expense)
        {
            var existingExpense = await _context.Expenses.FirstOrDefaultAsync(e => e.Id == id);
            if (existingExpense == null)
            {
                return NotFound();
            }

            existingExpense.Amount = expense.Amount;
            existingExpense.Category = expense.Category;
            existingExpense.Status = expense.Status;
            existingExpense.Date = expense.Date;
            existingExpense.SubmittedBy = expense.SubmittedBy;

            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
