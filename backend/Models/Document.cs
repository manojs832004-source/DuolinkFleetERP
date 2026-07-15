using System;

namespace DuolinkERP.Api.Models
{
    public class Document
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string CompanyId { get; set; } = string.Empty;
        public string DocumentType { get; set; } = string.Empty;
        public string LinkedAsset { get; set; } = string.Empty;
        public string UploadDate { get; set; } = string.Empty;
        public string IssueDate { get; set; } = string.Empty;
        public string ExpiryDate { get; set; } = string.Empty;
        public string Status { get; set; } = "Valid";
        public string? FileName { get; set; }
        public string? FileContentBase64 { get; set; }

        public Company? Company { get; set; }
    }
}
