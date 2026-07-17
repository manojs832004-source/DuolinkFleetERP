using Microsoft.AspNetCore.Identity;

namespace DuolinkERP.Api.Models
{
    public class ApplicationUser : IdentityUser
    {
        public string? CompanyId { get; set; }
        public string Role { get; set; } = string.Empty;
        
        public Company? Company { get; set; }
    }
}
