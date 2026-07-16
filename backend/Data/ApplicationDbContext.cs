using DuolinkERP.Api.Models;
using Microsoft.EntityFrameworkCore;
using System;

namespace DuolinkERP.Api.Data
{
    public class ApplicationDbContext : DbContext
    {
        private readonly string _currentCompanyId;

        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {
            _currentCompanyId = string.Empty;
        }

        public DbSet<Subscription> Subscriptions { get; set; }
        public DbSet<Company> Companies { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<Vehicle> Vehicles { get; set; }
        public DbSet<Driver> Drivers { get; set; }
        public DbSet<Operator> Operators { get; set; }
        public DbSet<Customer> Customers { get; set; }
        public DbSet<Trip> Trips { get; set; }
        public DbSet<Expense> Expenses { get; set; }
        public DbSet<Payroll> Payrolls { get; set; }
        public DbSet<Invoice> Invoices { get; set; }
        public DbSet<MaintenanceLog> MaintenanceLogs { get; set; }
        public DbSet<Document> Documents { get; set; }
        public DbSet<Vendor> Vendors { get; set; }
        public DbSet<FuelLog> FuelLogs { get; set; }
        public DbSet<TyreRecord> TyreRecords { get; set; }
        public DbSet<TelematicsHardware> TelematicsHardwares { get; set; }
        public DbSet<AssetHandover> AssetHandovers { get; set; }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Company>().HasQueryFilter(e => string.IsNullOrEmpty(_currentCompanyId) || e.Id == _currentCompanyId);
            modelBuilder.Entity<User>().HasQueryFilter(e => string.IsNullOrEmpty(_currentCompanyId) || e.CompanyId == _currentCompanyId);
            modelBuilder.Entity<Vehicle>().HasQueryFilter(e => string.IsNullOrEmpty(_currentCompanyId) || e.CompanyId == _currentCompanyId);
            modelBuilder.Entity<Driver>().HasQueryFilter(e => string.IsNullOrEmpty(_currentCompanyId) || e.CompanyId == _currentCompanyId);
            modelBuilder.Entity<Operator>().HasQueryFilter(e => string.IsNullOrEmpty(_currentCompanyId) || e.CompanyId == _currentCompanyId);
            modelBuilder.Entity<Customer>().HasQueryFilter(e => string.IsNullOrEmpty(_currentCompanyId) || e.CompanyId == _currentCompanyId);
            modelBuilder.Entity<Trip>().HasQueryFilter(e => string.IsNullOrEmpty(_currentCompanyId) || e.CompanyId == _currentCompanyId);
            modelBuilder.Entity<Expense>().HasQueryFilter(e => string.IsNullOrEmpty(_currentCompanyId) || e.CompanyId == _currentCompanyId);
            modelBuilder.Entity<Payroll>().HasQueryFilter(e => string.IsNullOrEmpty(_currentCompanyId) || e.CompanyId == _currentCompanyId);
            modelBuilder.Entity<Invoice>().HasQueryFilter(e => string.IsNullOrEmpty(_currentCompanyId) || e.CompanyId == _currentCompanyId);
            modelBuilder.Entity<MaintenanceLog>().HasQueryFilter(e => string.IsNullOrEmpty(_currentCompanyId) || e.CompanyId == _currentCompanyId);
            modelBuilder.Entity<Document>().HasQueryFilter(e => string.IsNullOrEmpty(_currentCompanyId) || e.CompanyId == _currentCompanyId);
            modelBuilder.Entity<Vendor>().HasQueryFilter(e => string.IsNullOrEmpty(_currentCompanyId) || e.CompanyId == _currentCompanyId);
            modelBuilder.Entity<FuelLog>().HasQueryFilter(e => string.IsNullOrEmpty(_currentCompanyId) || e.CompanyId == _currentCompanyId);
            modelBuilder.Entity<TyreRecord>().HasQueryFilter(e => string.IsNullOrEmpty(_currentCompanyId) || e.CompanyId == _currentCompanyId);
            modelBuilder.Entity<TelematicsHardware>().HasQueryFilter(e => string.IsNullOrEmpty(_currentCompanyId) || e.CompanyId == _currentCompanyId);
            modelBuilder.Entity<AssetHandover>().HasQueryFilter(e => string.IsNullOrEmpty(_currentCompanyId) || e.CompanyId == _currentCompanyId);
        }
    }
}
