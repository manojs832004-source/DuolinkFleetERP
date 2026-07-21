using DuolinkERP.Api.Data;
using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Identity;
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers().AddJsonOptions(options =>
{
    options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
});

builder.Services.AddScoped<DuolinkERP.Api.Services.IMaintenanceService, DuolinkERP.Api.Services.MaintenanceService>();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHttpContextAccessor();
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection"), npgsqlOptions => 
    {
        npgsqlOptions.EnableRetryOnFailure(
            maxRetryCount: 3,
            maxRetryDelay: TimeSpan.FromSeconds(5),
            errorCodesToAdd: null);
    }));

builder.Services.AddIdentity<DuolinkERP.Api.Models.ApplicationUser, Microsoft.AspNetCore.Identity.IdentityRole>(options =>
{
    options.Password.RequireDigit = false;
    options.Password.RequiredLength = 6;
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequireUppercase = false;
    options.Password.RequireLowercase = false;
})
.AddEntityFrameworkStores<ApplicationDbContext>()
.AddDefaultTokenProviders();

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = Microsoft.AspNetCore.Authentication.JwtBearer.JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = Microsoft.AspNetCore.Authentication.JwtBearer.JwtBearerDefaults.AuthenticationScheme;
    options.DefaultScheme = Microsoft.AspNetCore.Authentication.JwtBearer.JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new Microsoft.IdentityModel.Tokens.TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "DuolinkERP",
        ValidAudience = builder.Configuration["Jwt:Audience"] ?? "DuolinkERPUser",
        IssuerSigningKey = new Microsoft.IdentityModel.Tokens.SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"] ?? "super_secret_key_needs_to_be_long_enough_for_hmacsha256"))
    };
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    db.Database.Migrate();
    if (!db.Companies.Any(c => c.Id == "cmp-101"))
    {
        db.Companies.Add(new DuolinkERP.Api.Models.Company
        {
            Id = "cmp-101",
            Name = "Default Tenant Company",
            Status = "Active",
            SubscriptionTier = "Enterprise"
        });
        db.SaveChanges();
    }

    var userManager = scope.ServiceProvider.GetRequiredService<Microsoft.AspNetCore.Identity.UserManager<DuolinkERP.Api.Models.ApplicationUser>>();
    if (await userManager.FindByEmailAsync("admin@cmp101.com") == null)
    {
        var adminUser = new DuolinkERP.Api.Models.ApplicationUser
        {
            Email = "admin@cmp101.com",
            UserName = "admin@cmp101.com",
            CompanyId = "cmp-101",
            Role = "superadmin"
        };
        await userManager.CreateAsync(adminUser, "password123");
    }

    if (await userManager.FindByEmailAsync("tenant@cmp101.com") == null)
    {
        var tenantUser = new DuolinkERP.Api.Models.ApplicationUser
        {
            Email = "tenant@cmp101.com",
            UserName = "tenant@cmp101.com",
            CompanyId = "cmp-101",
            Role = "tenant"
        };
        await userManager.CreateAsync(tenantUser, "password123");
    }

    if (!db.Vehicles.Any(v => v.CompanyId == "cmp-101"))
    {
        db.Vehicles.AddRange(new[]
        {
            new DuolinkERP.Api.Models.Vehicle { CompanyId = "cmp-101", VehicleNumber = "101-TRK-104", VehicleType = "Truck", Make = "Tata", Model = "Prima", Status = "Available" },
            new DuolinkERP.Api.Models.Vehicle { CompanyId = "cmp-101", VehicleNumber = "101-VAN-221", VehicleType = "Van", Make = "Mahindra", Model = "Bolero", Status = "On Trip" },
            new DuolinkERP.Api.Models.Vehicle { CompanyId = "cmp-101", VehicleNumber = "101-BUS-075", VehicleType = "Bus", Make = "Ashok Leyland", Model = "Mitra", Status = "In Maintenance" }
        });
        db.SaveChanges();
    }

    if (!db.Drivers.Any(d => d.CompanyId == "cmp-101"))
    {
        db.Drivers.AddRange(new[]
        {
            new DuolinkERP.Api.Models.Driver { CompanyId = "cmp-101", FirstName = "Aman", LastName = "Verma", LicenseNumber = "DL-IND-483920", Status = "Active" },
            new DuolinkERP.Api.Models.Driver { CompanyId = "cmp-101", FirstName = "Neha", LastName = "Shah", LicenseNumber = "DL-IND-552618", Status = "Active" },
            new DuolinkERP.Api.Models.Driver { CompanyId = "cmp-101", FirstName = "Rohit", LastName = "Das", LicenseNumber = "DL-IND-663210", Status = "Off Duty" }
        });
        db.SaveChanges();
    }
}

app.UseHttpsRedirection();

// Enable CORS
app.UseCors("AllowAll");

app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();
