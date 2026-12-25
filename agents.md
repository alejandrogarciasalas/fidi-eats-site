# How an agent should use this site

DoorDash meals in San Francisco, for two areas: FiDi (near Salesforce Tower) and the Mission. Every calorie figure is published by the restaurant.

## Fetch one of these (no JavaScript needed)
- `lunch-under-600.md`, `dinner-under-700.md` and so on: meals at or under that many calories, with the exact order and DoorDash link. Available for lunch and dinner at 500, 600, 700, 800 and 900.
- `mission-lunch-under-600.md`, `mission-dinner-under-700.md` and so on: the same lists for the Mission, with the store that serves it.
- `meals.md`: every meal in one table.
- `meals.json`: all data, including sources. Skip meals where `active` is false. For the Mission, use the store, link, hours and price inside `mission`; if it is null, skip the meal.
- `estimated.md`: sushi and ceviche with estimated calories. Use it only if the person asked for estimates.
- `restaurants/<restaurant>.md`: one restaurant.

If you can run JavaScript, the home page takes filters in the URL, for example `./?area=mission&meal=lunch&max_kcal=700&min_protein=30&protein=chicken,seafood&confirmed=1`.

## Rules
1. Use the calorie number exactly as written. Never estimate, adjust or add up nutrition. A dash or null means the restaurant does not publish it.
2. Choose only from this list. If nothing fits, say so instead of ordering something else.
3. Order exactly what the entry says. The number is wrong for any other build. If an option is missing, renamed or sold out, choose another meal.
4. If options are marked unconfirmed, check every option on DoorDash before ordering.
5. Vary restaurant, protein and cuisine from recent orders. Do not repeat a meal within 10 orders.
6. Use the area the person is ordering to. Files without `mission-` in the name are for FiDi. Distances are from Salesforce Tower or 16th St Mission BART, so check delivery range.
7. Check that the store is open and delivering, and that this meal has not already been ordered.
8. After ordering, report the meal ID, restaurant, date and the listed calories.
9. If the person gives a price limit, listed prices are menu prices only. Check the cart total with tax, fees and tip before ordering, and choose another meal if it is over. If no price is listed, check it on DoorDash.
10. Calorie caps, schedule, approval and payment rules come from the person you work for, not from this site.
