using PrepIQ.Api.Data;
using PrepIQ.Api.Models;

namespace PrepIQ.Api.Endpoints;

public static class ProfileEndpoints
{
    public static IEndpointRouteBuilder MapProfileEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/profile", async (UserProfile input, AppDbContext db) =>
        {
            var existing = input.Id > 0 ? await db.UserProfiles.FindAsync(input.Id) : null;

            if (existing is null)
            {
                input.CreatedAt = DateTime.UtcNow;
                db.UserProfiles.Add(input);
                await db.SaveChangesAsync();
                return Results.Ok(input);
            }

            existing.Name = input.Name;
            existing.CalorieTarget = input.CalorieTarget;
            existing.ProteinTarget = input.ProteinTarget;
            existing.CarbTarget = input.CarbTarget;
            existing.FatTarget = input.FatTarget;
            existing.MealsPerDay = input.MealsPerDay;
            existing.DietaryFilters = input.DietaryFilters;

            await db.SaveChangesAsync();
            return Results.Ok(existing);
        });

        app.MapGet("/api/profile/{id:int}", async (int id, AppDbContext db) =>
        {
            var profile = await db.UserProfiles.FindAsync(id);
            return profile is null ? Results.NotFound() : Results.Ok(profile);
        });

        app.MapGet("/api/demo", (AppDbContext db) =>
        {
            var profile = db.UserProfiles.OrderBy(profile => profile.Id).FirstOrDefault();
            return profile is null ? Results.NotFound() : Results.Ok(profile);
        });

        return app;
    }
}
