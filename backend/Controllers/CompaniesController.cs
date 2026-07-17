using DuolinkERP.Api.Data;
using DuolinkERP.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace DuolinkERP.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CompaniesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;

        public CompaniesController(ApplicationDbContext context, UserManager<ApplicationUser> userManager)
        {
            _context = context;
            _userManager = userManager;
        }

        public class CompanyCreateDto
        {
            public string Name { get; set; } = string.Empty;
            public string AdminEmail { get; set; } = string.Empty;
            public string AdminPassword { get; set; } = string.Empty;
            public string Domain { get; set; } = string.Empty;
            public string Status { get; set; } = string.Empty;
            public string SubscriptionTier { get; set; } = string.Empty;
        }

        public class CompanyProfileDto
        {
            public string Id { get; set; } = string.Empty;
            public string Name { get; set; } = string.Empty;
            public string Status { get; set; } = string.Empty;
            public string SubscriptionTier { get; set; } = string.Empty;
            public int Members { get; set; }
            public int Drivers { get; set; }
            public int Operators { get; set; }
            public int Vehicles { get; set; }
            public decimal MonthlyRevenue { get; set; }
            public int PermissionsScore { get; set; }
            public string LastSync { get; set; } = string.Empty;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<CompanyProfileDto>>> GetCompanies()
        {
            var companies = await _context.Companies
                .Include(c => c.Users)
                .Include(c => c.Drivers)
                .Include(c => c.Operators)
                .Include(c => c.Vehicles)
                .ToListAsync();

            var dtos = companies.Select(c => new CompanyProfileDto
            {
                Id = c.Id,
                Name = c.Name,
                Status = c.Status,
                SubscriptionTier = c.SubscriptionTier,
                Members = c.Users.Count,
                Drivers = c.Drivers.Count,
                Operators = c.Operators.Count,
                Vehicles = c.Vehicles.Count,
                MonthlyRevenue = 0,
                PermissionsScore = 100,
                LastSync = DateTime.UtcNow.ToString("o")
            }).ToList();

            return Ok(dtos);
        }

        [HttpPost]
        public async Task<ActionResult<CompanyProfileDto>> CreateCompany(CompanyCreateDto dto)
        {
            var company = new Company
            {
                Id = Guid.NewGuid().ToString(),
                Name = dto.Name,
                Status = dto.Status,
                SubscriptionTier = dto.SubscriptionTier,
                AdminEmail = dto.AdminEmail,
                Domain = dto.Domain
            };

            _context.Companies.Add(company);
            await _context.SaveChangesAsync();

            if (!string.IsNullOrEmpty(dto.AdminEmail) && !string.IsNullOrEmpty(dto.AdminPassword))
            {
                var user = new ApplicationUser
                {
                    UserName = dto.AdminEmail,
                    Email = dto.AdminEmail,
                    CompanyId = company.Id,
                    Role = "tenant"
                };
                await _userManager.CreateAsync(user, dto.AdminPassword);
            }

            var resultDto = new CompanyProfileDto
            {
                Id = company.Id,
                Name = company.Name,
                Status = company.Status,
                SubscriptionTier = company.SubscriptionTier,
                Members = 0,
                Drivers = 0,
                Operators = 0,
                Vehicles = 0,
                MonthlyRevenue = 0,
                PermissionsScore = 100,
                LastSync = DateTime.UtcNow.ToString("o")
            };

            return CreatedAtAction(nameof(GetCompanies), new { id = company.Id }, resultDto);
        }
    }
}
