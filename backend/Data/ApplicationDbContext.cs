using DuolinkERP.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using System;
using Microsoft.AspNetCore.Http;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace DuolinkERP.Api.Data
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
    {
        private readonly IHttpContextAccessor _httpContextAccessor;

        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options, IHttpContextAccessor httpContextAccessor) : base(options)
        {
            _httpContextAccessor = httpContextAccessor;
        }

        public DbSet<Subscription> Subscriptions { get; set; }
        public DbSet<Company> Companies { get; set; }
        public DbSet<Vehicle> Vehicles { get; set; }
        public DbSet<Driver> Drivers { get; set; }
        public DbSet<Operator> Operators { get; set; }
        public DbSet<Customer> Customers { get; set; }
        public DbSet<CustomerContract> CustomerContracts { get; set; }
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

            var tenantEntities = modelBuilder.Model.GetEntityTypes()
                .Where(t => typeof(ITenantEntity).IsAssignableFrom(t.ClrType));

            foreach (var entity in tenantEntities)
            {
                modelBuilder.Entity(entity.ClrType)
                    .HasIndex(nameof(ITenantEntity.CompanyId));

                var method = typeof(ApplicationDbContext)
                    .GetMethod(nameof(ConfigureTenantFilter), System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance)
                    ?.MakeGenericMethod(entity.ClrType);

                method?.Invoke(this, new object[] { modelBuilder });
            }
            
            modelBuilder.Entity<ApplicationUser>().HasQueryFilter(e => string.IsNullOrEmpty(CurrentCompanyId) || e.CompanyId == CurrentCompanyId);
            modelBuilder.Entity<Company>().HasQueryFilter(e => string.IsNullOrEmpty(CurrentCompanyId) || e.Id == CurrentCompanyId);
        }

        private void ConfigureTenantFilter<TEntity>(ModelBuilder modelBuilder) where TEntity : class, ITenantEntity
        {
            modelBuilder.Entity<TEntity>().HasQueryFilter(e => string.IsNullOrEmpty(CurrentCompanyId) || e.CompanyId == CurrentCompanyId);
        }

        private string CurrentCompanyId
        {
            get
            {
                var user = _httpContextAccessor.HttpContext?.User;
                return user?.FindFirst("CompanyId")?.Value ?? string.Empty;
            }
        }

        public override int SaveChanges()
        {
            ApplyTenantMetadata();
            return base.SaveChanges();
        }

        public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            ApplyTenantMetadata();
            return base.SaveChangesAsync(cancellationToken);
        }

        private void ApplyTenantMetadata()
        {
            var companyId = CurrentCompanyId;
            var entries = ChangeTracker.Entries<ITenantEntity>();
            foreach (var entry in entries)
            {
                if (entry.State == EntityState.Added)
                {
                    if (string.IsNullOrEmpty(entry.Entity.CompanyId) && !string.IsNullOrEmpty(companyId))
                    {
                        entry.Entity.CompanyId = companyId;
                    }
                    if (entry.Entity is BaseEntity baseEntity)
                    {
                        baseEntity.CreatedAt = DateTime.UtcNow;
                    }
                }
                else if (entry.State == EntityState.Modified)
                {
                    if (entry.Entity is BaseEntity baseEntity)
                    {
                        baseEntity.UpdatedAt = DateTime.UtcNow;
                    }
                }
            }
        }
    }
}
