using DuolinkERP.Api.Data;
using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

// Configure JSON serialization to ignore reference cycles
builder.Services.AddControllers().AddJsonOptions(options =>
{
    options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
});

builder.Services.AddScoped<DuolinkERP.Api.Services.IMaintenanceService, DuolinkERP.Api.Services.MaintenanceService>();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Configure CORS for frontend access
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

builder.Services.AddAuthentication(Microsoft.AspNetCore.Authentication.JwtBearer.JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new Microsoft.IdentityModel.Tokens.TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new Microsoft.IdentityModel.Tokens.SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"] ?? "default_secret_key_that_should_be_long_enough"))
        };
    });

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection"), npgsqlOptions => 
    {
        npgsqlOptions.EnableRetryOnFailure(
            maxRetryCount: 3,
            maxRetryDelay: TimeSpan.FromSeconds(5),
            errorCodesToAdd: null);
    }));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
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

    if (!db.Vehicles.Any(v => v.CompanyId == "cmp-101"))
    {
        db.Vehicles.AddRange(new[]
        {
            new DuolinkERP.Api.Models.Vehicle { Id = "cmp-101-veh-1", CompanyId = "cmp-101", VehicleNumber = "101-TRK-104", VehicleType = "Truck", Make = "Tata", Model = "Prima", Status = "Available" },
            new DuolinkERP.Api.Models.Vehicle { Id = "cmp-101-veh-2", CompanyId = "cmp-101", VehicleNumber = "101-VAN-221", VehicleType = "Van", Make = "Mahindra", Model = "Bolero", Status = "On Trip" },
            new DuolinkERP.Api.Models.Vehicle { Id = "cmp-101-veh-3", CompanyId = "cmp-101", VehicleNumber = "101-BUS-075", VehicleType = "Bus", Make = "Ashok Leyland", Model = "Mitra", Status = "In Maintenance" }
        });
        db.SaveChanges();
    }

    if (!db.Drivers.Any(d => d.CompanyId == "cmp-101"))
    {
        db.Drivers.AddRange(new[]
        {
            new DuolinkERP.Api.Models.Driver { Id = "cmp-101-drv-1", CompanyId = "cmp-101", FirstName = "Aman", LastName = "Verma", LicenseNumber = "DL-IND-483920", Status = "Active" },
            new DuolinkERP.Api.Models.Driver { Id = "cmp-101-drv-2", CompanyId = "cmp-101", FirstName = "Neha", LastName = "Shah", LicenseNumber = "DL-IND-552618", Status = "Active" },
            new DuolinkERP.Api.Models.Driver { Id = "cmp-101-drv-3", CompanyId = "cmp-101", FirstName = "Rohit", LastName = "Das", LicenseNumber = "DL-IND-663210", Status = "Off Duty" }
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
