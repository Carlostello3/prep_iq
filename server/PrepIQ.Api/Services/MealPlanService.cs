using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using PrepIQ.Api.Data;
using PrepIQ.Api.Models;

namespace PrepIQ.Api.Services;

public class MealPlanService(AppDbContext db, ClaudeService claudeService, IConfiguration configuration, ILogger<MealPlanService> logger)
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    public async Task<MealPlan> GenerateMealPlanAsync(int profileId, DateTime weekStarting, bool regenerate)
    {
        var profile = await db.UserProfiles.FindAsync(profileId)
                      ?? throw new InvalidOperationException("Profile not found.");

        var normalizedWeekStart = DateTime.SpecifyKind(weekStarting.Date, DateTimeKind.Utc);

        if (!regenerate)
        {
            var existing = await db.MealPlans
                .Include(plan => plan.UserProfile)
                .Include(plan => plan.Meals)
                .Include(plan => plan.PrepSteps)
                .FirstOrDefaultAsync(plan => plan.UserProfileId == profileId && plan.WeekStarting == normalizedWeekStart);

            if (existing is not null)
            {
                return existing;
            }
        }

        if (regenerate)
        {
            var existingPlans = await db.MealPlans
                .Where(plan => plan.UserProfileId == profileId && plan.WeekStarting == normalizedWeekStart)
                .ToListAsync();

            if (existingPlans.Count > 0)
            {
                db.MealPlans.RemoveRange(existingPlans);
                await db.SaveChangesAsync();
            }
        }

        var payload = await GeneratePayloadAsync(profile);
        var mealPlan = new MealPlan
        {
            UserProfileId = profile.Id,
            WeekStarting = normalizedWeekStart,
            ShoppingListJson = JsonSerializer.Serialize(payload.ShoppingList),
            Meals = payload.Meals.Select(meal => new Meal
            {
                Name = meal.Name,
                Description = meal.Description,
                Ingredients = JsonSerializer.Serialize(meal.Ingredients),
                Calories = meal.Calories,
                Protein = meal.Protein,
                Carbs = meal.Carbs,
                Fat = meal.Fat,
                PrepTimeMinutes = meal.PrepTimeMinutes,
                MealType = meal.MealType,
                DayOfWeek = meal.DayOfWeek
            }).ToList(),
            PrepSteps = payload.PrepSteps.Select(step => new PrepStep
            {
                Order = step.Order,
                Task = step.Task,
                EstimatedMinutes = step.EstimatedMinutes,
                Category = step.Category
            }).ToList()
        };

        db.MealPlans.Add(mealPlan);
        await db.SaveChangesAsync();

        return await db.MealPlans
                   .Include(plan => plan.UserProfile)
                   .Include(plan => plan.Meals)
                   .Include(plan => plan.PrepSteps)
                   .FirstAsync(plan => plan.Id == mealPlan.Id);
    }

    private async Task<GeneratedMealPlanPayload> GeneratePayloadAsync(UserProfile profile)
    {
        var apiKey = configuration["Anthropic:ApiKey"];

        if (string.IsNullOrWhiteSpace(apiKey) || apiKey == "YOUR_ANTHROPIC_API_KEY_HERE")
        {
            return BuildFallbackPlan(profile);
        }

        try
        {
            var rawJson = await claudeService.GenerateMealPlan(profile);
            var parsed = JsonSerializer.Deserialize<GeneratedMealPlanPayload>(rawJson, JsonOptions);
            if (parsed is null || parsed.Meals.Count == 0 || parsed.PrepSteps.Count == 0 || parsed.ShoppingList.Count == 0)
            {
                throw new InvalidOperationException("Claude returned an incomplete meal plan payload.");
            }

            return parsed;
        }
        catch (Exception exception)
        {
            logger.LogWarning(exception, "Falling back to deterministic demo generation for profile {ProfileId}", profile.Id);
            return BuildFallbackPlan(profile);
        }
    }

    private static GeneratedMealPlanPayload BuildFallbackPlan(UserProfile profile)
    {
        var mealTemplates = BuildTemplates(profile);
        var meals = new List<GeneratedMeal>();

        for (var day = 1; day <= 7; day++)
        {
            foreach (var meal in mealTemplates)
            {
                meals.Add(new GeneratedMeal
                {
                    Name = meal.Name,
                    Description = meal.Description,
                    Ingredients = [.. meal.Ingredients],
                    Calories = meal.Calories,
                    Protein = meal.Protein,
                    Carbs = meal.Carbs,
                    Fat = meal.Fat,
                    PrepTimeMinutes = meal.PrepTimeMinutes,
                    MealType = meal.MealType,
                    DayOfWeek = day
                });
            }
        }

        var shoppingList = new Dictionary<string, List<string>>
        {
            ["Protein"] = ["2 kg chicken breast", "1.2 kg extra-lean ground turkey", "2 dozen eggs", "1 kg Greek yogurt"],
            ["Grains"] = ["1.5 kg rice", "900 g oats", "1 pack tortillas"],
            ["Produce"] = ["2 bags spinach", "3 heads broccoli", "4 cucumbers", "4 bell peppers", "2 cartons berries", "2 avocados"],
            ["Dairy"] = ["500 g feta", "500 ml egg whites"],
            ["Pantry"] = ["Olive oil", "Garlic powder", "Paprika", "Cinnamon", "Salsa", "Peanut butter"]
        };

        return new GeneratedMealPlanPayload
        {
            Meals = meals,
            PrepSteps =
            [
                new() { Order = 1, Task = "Cook the week’s rice base and cool it on sheet pans for fast portioning.", EstimatedMinutes = 35, Category = "cook" },
                new() { Order = 2, Task = "Roast or grill the chicken breast batch with the same seasoning blend for lunch bowls.", EstimatedMinutes = 30, Category = "cook" },
                new() { Order = 3, Task = "Brown the turkey with peppers and salsa for dinner portions.", EstimatedMinutes = 22, Category = "cook" },
                new() { Order = 4, Task = "Chop cucumbers, broccoli, berries, and spinach add-ins for quick assembly.", EstimatedMinutes = 18, Category = "chop" },
                new() { Order = 5, Task = "Assemble breakfast jars, lunch bowls, and snack boxes by day.", EstimatedMinutes = 28, Category = "assemble" },
                new() { Order = 6, Task = "Seal, label, and refrigerate or freeze finished containers.", EstimatedMinutes = 10, Category = "store" }
            ],
            ShoppingList = shoppingList
        };
    }

    private static List<GeneratedMeal> BuildTemplates(UserProfile profile)
    {
        var mealsPerDay = Math.Clamp(profile.MealsPerDay, 3, 6);
        var baseMeals = new List<GeneratedMeal>
        {
            CreateMeal("Power Oats Jar", "Overnight oats, whey, berries, and cinnamon for a high-protein breakfast.", profile, 0.23, "breakfast", ["80 g oats", "1 scoop whey", "150 g berries", "10 g chia", "cinnamon"]),
            CreateMeal("Chicken Macro Bowl", "Chicken, rice, spinach, cucumber, and feta with yogurt dressing.", profile, 0.28, "lunch", ["200 g chicken breast", "150 g rice", "spinach", "cucumber", "40 g feta"]),
            CreateMeal("Turkey Prep Skillet", "Lean turkey, peppers, broccoli, and rice with salsa.", profile, 0.27, "dinner", ["180 g turkey", "120 g rice", "broccoli", "bell pepper", "salsa"]),
            CreateMeal("Greek Yogurt Crunch", "Greek yogurt, berries, granola, and peanut butter.", profile, 0.22, "snack", ["250 g Greek yogurt", "100 g berries", "25 g granola", "16 g peanut butter"])
        };

        if (mealsPerDay <= 4)
        {
            return baseMeals.Take(mealsPerDay).ToList();
        }

        baseMeals.Add(CreateMeal("Egg Wrap Stack", "Eggs, egg whites, spinach, and tortillas for an easy handheld meal.", profile, 0.18, "snack", ["2 eggs", "150 ml egg whites", "1 tortilla", "spinach"]));

        if (mealsPerDay == 5)
        {
            return baseMeals;
        }

        baseMeals.Add(CreateMeal("Recovery Shake", "Milk, whey, banana, and oats blended for a quick macro top-up.", profile, 0.14, "snack", ["1 scoop whey", "250 ml milk", "1 banana", "30 g oats"]));
        return baseMeals;
    }

    private static GeneratedMeal CreateMeal(string name, string description, UserProfile profile, double calorieShare, string mealType, string[] ingredients)
    {
        var calories = Math.Max(250, (int)Math.Round(profile.CalorieTarget * calorieShare));
        var protein = Math.Max(20, (int)Math.Round(profile.ProteinTarget * calorieShare));
        var carbs = Math.Max(15, (int)Math.Round(profile.CarbTarget * calorieShare));
        var fat = Math.Max(8, (int)Math.Round(profile.FatTarget * calorieShare));

        return new GeneratedMeal
        {
            Name = name,
            Description = description,
            Ingredients = ingredients.ToList(),
            Calories = calories,
            Protein = protein,
            Carbs = carbs,
            Fat = fat,
            PrepTimeMinutes = mealType == "snack" ? 10 : 20,
            MealType = mealType,
            DayOfWeek = 1
        };
    }
}

public class GenerateMealPlanRequest
{
    public int ProfileId { get; set; }
    public DateTime WeekStarting { get; set; }
    public bool Regenerate { get; set; }
}

public class GeneratedMealPlanPayload
{
    public List<GeneratedMeal> Meals { get; set; } = [];
    public List<GeneratedPrepStep> PrepSteps { get; set; } = [];
    public Dictionary<string, List<string>> ShoppingList { get; set; } = [];
}

public class GeneratedMeal
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public List<string> Ingredients { get; set; } = [];
    public int Calories { get; set; }
    public int Protein { get; set; }
    public int Carbs { get; set; }
    public int Fat { get; set; }
    public int PrepTimeMinutes { get; set; }
    public string MealType { get; set; } = string.Empty;
    public int DayOfWeek { get; set; }
}

public class GeneratedPrepStep
{
    public int Order { get; set; }
    public string Task { get; set; } = string.Empty;
    public int EstimatedMinutes { get; set; }
    public string Category { get; set; } = string.Empty;
}
