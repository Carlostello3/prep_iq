using Microsoft.EntityFrameworkCore;
using PrepIQ.Api.Data;
using PrepIQ.Api.Endpoints;
using PrepIQ.Api.Services;

var builder = WebApplication.CreateBuilder(args);
var certificatePath = Path.Combine(builder.Environment.ContentRootPath, "prepiq-devcert.pfx");

builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseSqlite(
        builder.Configuration.GetConnectionString("DefaultConnection"),
        sqliteOptions => sqliteOptions.UseQuerySplittingBehavior(QuerySplittingBehavior.SplitQuery)));

builder.Services.AddHttpClient<ClaudeService>();
builder.Services.AddScoped<MealPlanService>();

builder.Services.AddCors(opt => opt.AddDefaultPolicy(policy =>
    policy.WithOrigins(builder.Configuration.GetSection("AllowedOrigins").Get<string[]>() ?? ["http://localhost:5173"])
          .AllowAnyHeader()
          .AllowAnyMethod()));

builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
});

builder.WebHost.ConfigureKestrel(options =>
{
    options.ListenLocalhost(5000);

    if (File.Exists(certificatePath))
    {
        options.ListenLocalhost(5001, listenOptions => listenOptions.UseHttps(certificatePath, "prepiq-local"));
    }
});

var app = builder.Build();

app.UseCors();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
    DbSeeder.Seed(db);
}

app.MapProfileEndpoints();
app.MapMealPlanEndpoints();
app.Run();
