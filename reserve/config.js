// 訂位設定：API 網址、時段、人數、訂金。需與 supabase/functions/api/index.ts 最上面的設定一致。
const API = "https://pdheuywqtsicwdxcopxb.supabase.co/functions/v1/api";
const SHIFTS = [["咖啡時段", "12:00", "18:00"], ["調酒時段", "20:00", "01:00"]];  // 最晚可訂時間；01:00 = 隔日凌晨
const MAX_PARTY = 8, PER_PERSON = 200, FLAT = 0, STEP = 10, CLOSED_WEEKDAY = 1;  // 只是預設值；真正的公休日請到後台 admin/ 的「公休日設定」修改
const PAY = { card: false, transfer: true };  // 付款方式：綠界刷卡、銀行轉帳。還沒申請綠界前 card 請維持 false，申請好再改成 true
// ============================================
const BANK = "(013) 003506161974 陳O宏";  // 匯款資訊，直接顯示在訂位頁（email 裡的匯款資訊在 supabase/functions/api/index.ts 的 CFG.bank）
