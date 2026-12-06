// 訂位設定：API 網址、時段、人數、訂金。需與 supabase/functions/api/index.ts 最上面的設定一致。
// ===== 可調整設定（需與 api/index.ts 一致）=====
const API = "https://YOUR-PROJECT.supabase.co/functions/v1/api";
const SHIFTS = [["咖啡時段", "12:00", "18:00"], ["調酒時段", "20:00", "01:00"]];
const MAX_PARTY = 8, PER_PERSON = 200, FLAT = 0, STEP = 10, CLOSED_WEEKDAY = 1;
// ============================================
