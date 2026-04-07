using System.Net.Http.Json;
using PrepIQ.Api.Models;

namespace PrepIQ.Api.Services;

public class ClaudeService
{
    private readonly HttpClient _http;
    private readonly string _apiKey;

    public ClaudeService(IConfiguration config, HttpClient http)
    {
        _http = http;
        _apiKey = config["Anthropic:ApiKey"] ??
                  throw new Exception("Anthropic API key not configured");
        _http.DefaultRequestHeaders.Add("x-api-key", _apiKey);
        _http.DefaultRequestHeaders.Add("anthropic-version", "2023-06-01");
    }

    public async Task<string> GenerateMealPlan(UserProfile profile)
    {
        var prompt = BuildPrompt(profile);
        var request = new
        {
            model = "claude-sonnet-4-20250514",
            max_tokens = 4096,
            messages = new[]
            {
                new { role = "user", content = prompt }
            }
        };
        var response = await _http.PostAsJsonAsync(
            "https://api.anthropic.com/v1/messages", request);
        response.EnsureSuccessStatusCode();
        var result = await response.Content.ReadFromJsonAsync<ClaudeResponse>();
        return result?.Content?[0]?.Text ?? "{}";
    }

    private string BuildPrompt(UserProfile p) => $@"
        You are a meal prep expert and nutritionist.
        Generate a 7-day macro-optimized meal prep plan.

        USER TARGETS (daily):
        - Calories: {p.CalorieTarget} kcal
        - Protein: {p.ProteinTarget}g
        - Carbs: {p.CarbTarget}g
        - Fat: {p.FatTarget}g
        - Meals per day: {p.MealsPerDay}
        - Dietary filters: {p.DietaryFilters}

        RULES:
        1. Design meals for BATCH COOKING — each meal should be prepped
           in bulk and portioned for multiple days.
        2. Minimize unique ingredients to reduce grocery cost.
        3. Each day's total macros must be within 5% of targets.
        4. Include realistic prep times.
        5. Meals should be simple (max 8 ingredients each).

        IMPORTANT: Respond ONLY with a valid JSON object.
        No explanation, no markdown, no code blocks.
        Use this exact structure:
        {{
          ""meals"": [ {{ ""name"": string, ""description"": string,
            ""ingredients"": string[], ""calories"": int,
            ""protein"": int, ""carbs"": int, ""fat"": int,
            ""prepTimeMinutes"": int, ""mealType"": string,
            ""dayOfWeek"": int }} ],
          ""prepSteps"": [ {{ ""order"": int, ""task"": string,
            ""estimatedMinutes"": int, ""category"": string }} ],
          ""shoppingList"": {{ ""category"": [""item""] }}
        }}";
}

public record ClaudeResponse(List<ContentBlock> Content);
public record ContentBlock(string Type, string Text);
