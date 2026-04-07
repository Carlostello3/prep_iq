# PrepIQ — AI-Powered Macro Meal Prep Planner

## Who It's For
Fitness-focused individuals who track macros and batch-cook their meals weekly.
People doing body recomposition, athletes, or anyone who wants to stop guessing
and start prepping with a plan that actually hits their numbers.

## The Problem
Tracking macros and meal prepping are two great habits that don't talk to each
other. You know your protein target. You know you want to batch cook on Sunday.
But figuring out WHAT to cook, HOW MUCH, and in what ORDER is a 45-minute
planning session every week. PrepIQ eliminates that.

## What I Built
A web app where you enter your macro targets and dietary preferences, and the AI generates:
- A 7-day meal plan optimized to hit your daily numbers
- A batch-cook prep schedule (what to cook first, in parallel, how long each step takes)
- A consolidated shopping list grouped by category

## Key Decisions & Tradeoffs
- **No auth/accounts:** Kept scope tight. Profile stored in localStorage and
  backend SQLite. Would add auth in v2.
- **Claude over GPT:** Better instruction-following for structured JSON output
  and nutritional reasoning.
- **SQLite over Postgres:** Zero infrastructure for a 5-day build. Production
  would use Postgres.
- **Batch-cook framing:** Decided against daily recipe suggestions — the core
  insight is that meal preppers cook once and eat many times.

## What I Chose Not to Build
- User authentication and multi-user support
- Recipe image generation
- Grocery delivery API integration
- Mobile app (responsive web only)
- Historical plan tracking / analytics

## What I'd Do Next
- Add auth (Okta or Auth0) and cloud persistence
- Integrate grocery delivery APIs (Instacart, Walmart)
- Allow meal swaps (regenerate individual meals)
- Add a pantry tracker to avoid buying what you already have
- Native mobile app with push reminders on prep day
