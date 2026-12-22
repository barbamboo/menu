# Bamboo website update — 2026-12-22

## Included
- Homepage bamboo image now points to `assets/images/bamboo/bamboo-sway.gif` (the supplied 9-frame animation).
- Unified warm ivory palette across day and night presentation; the day/night menu behavior remains unchanged.
- Daytime online order page includes the orderable items already listed in the daytime menu data: pour-over coffee, olive oil coffee, tea, tuna wrap, duck toast, Basque cheesecake, Earl Grey/Oreo cheesecakes, waffle with ice cream, and baked granola. Items marked `Coming soon` in the menu remain unavailable for ordering.
- Checkout requires a pickup time between 12:00 and 19:00.
- Pickup time is saved with the order and displayed in the staff order board and LINE group notification. Customer phone remains in the LINE notification.
- Existing iCHEF workflow is untouched. This website remains an auxiliary daytime online-order channel.

## Required deployment steps
1. Upload the contents of this ZIP to the root of the `barbamboo/menu` repository (do not upload an extra enclosing folder).
2. In Supabase SQL Editor, run `supabase/migrations/20261222_add_pickup_time.sql` once. This adds the `pickup_time` column safely to existing `orders` tables.
3. Deploy the updated Supabase Edge Function `api` from `supabase/functions/api/index.ts`.
4. After GitHub Pages and the Edge Function finish deploying, test one takeaway order and one dine-in order. Confirm the pickup time, phone, table number, item list, total, and LINE notification.

## Important
- The SQL migration and Edge Function deployment are required for pickup-time submission to work against the existing database.
- No live GitHub or Supabase deployment has been performed by this ZIP build.
- Salt & Pepper Beef remains marked `Coming soon` because the current menu data has no confirmed price for it; it is not silently made orderable.
