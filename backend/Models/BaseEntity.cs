using System;

namespace DuolinkERP.Api.Models
{
    public abstract class BaseEntity : ITenantEntity
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string CompanyId { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }
}
