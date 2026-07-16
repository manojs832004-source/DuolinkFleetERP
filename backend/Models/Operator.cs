using System;

namespace DuolinkERP.Api.Models
{
    public class Operator
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string CompanyId { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string MachineType { get; set; } = string.Empty;
        public string Certification { get; set; } = string.Empty;
        public DateTime CertificationExpiration { get; set; }
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? CurrentAssignmentId { get; set; }

        public Company? Company { get; set; }
    }
}
