# Chef's Menu Manager — Part 3 (Final POE)

This project continues the Part 2 two-scene React Native application.

## Scenes
1. **Home:** Menu overview, statistics, search, course filters, menu list, edit and delete actions.
2. **Add/Edit:** Shared form to create a new dish or update an existing dish.

## Part 3 requirements covered
- Add, edit and delete menu items; changes update the displayed menu immediately.
- Search menu items by name.
- Filter by Starter, Main Course or Dessert.
- Clear search and filters to display the complete menu.
- Display total menu items, average price, and counts for each course.
- Reusable `StatCard` and `MenuItemCard` components.
- Shared add/edit form and reusable functions.
- Required-field and price validation.
- Inline success, error and delete-confirmation messages. No alert popups are used.

## Important data note
Menu items are stored in React state, so they remain available while the app is running. They are not saved permanently after the app is closed or reloaded because persistent storage was not part of the supplied Part 3 requirements.

## Run in Expo
1. Open the same Expo project used for Part 2.
2. Replace its `App.tsx` with this Part 3 `App.tsx`.
3. Run `npx expo start` and reload the app.

## References (Harvard style)
Meta Open Source (n.d.) *React Native: Components and APIs*. Available at: https://reactnative.dev/docs/components-and-apis (Accessed: 18 November 2026).

Meta Open Source (n.d.) *React: useState*. Available at: https://react.dev/reference/react/useState (Accessed: 18 November 2026).

Meta Open Source (n.d.) *Sharing state between components*. Available at: https://react.dev/learn/sharing-state-between-components (Accessed: 18 November 2026).
