using System;
using System.Collections.Generic;

namespace DuolinkERP.Api.Models
{
    public class Company
    {
        public string Id { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Status { get; set; } = "Active";
        public string SubscriptionTier { get; set; } = "Free";
        public string? AdminEmail { get; set; }
        public string? Domain { get; set; }

        public ICollection<ApplicationUser> Users { get; set; } = new List<ApplicationUser>();
        public ICollection<Vehicle> Vehicles { get; set; } = new List<Vehicle>();
        public ICollection<Driver> Drivers { get; set; } = new List<Driver>();
        public ICollection<Operator> Operators { get; set; } = new List<Operator>();
        public ICollection<Customer> Customers { get; set; } = new List<Customer>();
        public ICollection<Trip> Trips { get; set; } = new List<Trip>();
        public ICollection<Expense> Expenses { get; set; } = new List<Expense>();
        public ICollection<Payroll> Payrolls { get; set; } = new List<Payroll>();
        public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
        public ICollection<MaintenanceLog> MaintenanceLogs { get; set; } = new List<MaintenanceLog>();
        public ICollection<Document> Documents { get; set; } = new List<Document>();
    }
}
