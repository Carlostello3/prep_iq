using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using PrepIQ.Api.Data;
using PrepIQ.Api.Models;
using PrepIQ.Api.Services;

namespace PrepIQ.Api.Endpoints;

public static class MealPlanEndpoints
{
    public static IEndpointRouteBuilder MapMealPlanEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/mealplan/generate", async (GenerateMealPlanRequest request, MealPlanService service) =>
        {
            try
            {
                var mealPlan = await service.GenerateMealPlanAsync(request.ProfileId, request.WeekStarting, request.Regenerate);
                return Results.Ok(ToResponse(mealPlan));
            }
            catch (InvalidOperationException exception)
            {
                return Results.BadRequest(new { message = exception.Message });
            }
        });

        app.MapGet("/api/mealplan/{id:int}", async (int id, AppDbContext db) =>
        {
            var mealPlan = await db.MealPlans
                .Include(plan => plan.UserProfile)
                .Include(plan => plan.Meals)
                .Include(plan => plan.PrepSteps)
                .FirstOrDefaultAsync(plan => plan.Id == id);

            return mealPlan is null ? Results.NotFound() : Results.Ok(ToResponse(mealPlan));
        });

        app.MapGet("/api/mealplan/profile/{profileId:int}", async (int profileId, AppDbContext db) =>
        {
            var plans = await db.MealPlans
                .Include(plan => plan.UserProfile)
                .Include(plan => plan.Meals)
                .Include(plan => plan.PrepSteps)
                .Where(plan => plan.UserProfileId == profileId)
                .OrderByDescending(plan => plan.CreatedAt)
                .ToListAsync();

            return Results.Ok(plans.Select(ToResponse));
        });

        app.MapDelete("/api/mealplan/{id:int}", async (int id, AppDbContext db) =>
        {
            var mealPlan = await db.MealPlans.FindAsync(id);
            if (mealPlan is null)
            {
                return Results.NotFound();
            }

            db.MealPlans.Remove(mealPlan);
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        return app;
    }

    private static object ToResponse(MealPlan mealPlan)
    {
        var shoppingList = string.IsNullOrWhiteSpace(mealPlan.ShoppingListJson)
            ? new Dictionary<string, List<string>>()
            : JsonSerializer.Deserialize<Dictionary<string, List<string>>>(mealPlan.ShoppingListJson) ?? new Dictionary<string, List<string>>();

        return new
        {
            mealPlan.Id,
            mealPlan.WeekStarting,
            UserProfile = mealPlan.UserProfile,
            Meals = mealPlan.Meals
                .OrderBy(meal => meal.DayOfWeek)
                .ThenBy(meal => meal.MealType)
                .Select(meal => new
                {
                    meal.Id,
                    meal.Name,
                    meal.Description,
                    Ingredients = DeserializeIngredients(meal.Ingredients),
                    meal.Calories,
                    meal.Protein,
                    meal.Carbs,
                    meal.Fat,
                    meal.PrepTimeMinutes,
                    meal.MealType,
                    meal.DayOfWeek
                }),
            PrepSteps = mealPlan.PrepSteps
                .OrderBy(step => step.Order)
                .Select(step => new
                {
                    step.Id,
                    step.Order,
                    step.Task,
                    step.EstimatedMinutes,
                    step.Category
                }),
            ShoppingList = shoppingList
        };
    }

    private static List<string> DeserializeIngredients(string json) =>
        JsonSerializer.Deserialize<List<string>>(json) ?? [];
}
