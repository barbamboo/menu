// Google 寄信轉寄（不需要網域，用你自己的 Gmail 寄信）
// 用法請看 README 的「寄信設定」。SECRET 要和 Supabase 的 MAIL_WEBHOOK_SECRET 一樣。
const SECRET = "請改成你自己訂的一串密碼";

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.secret !== SECRET) return ContentService.createTextOutput("denied");
  MailApp.sendEmail({ to: d.to, subject: d.subject, htmlBody: d.html, name: "Bamboo Coffee & Cocktails" });
  return ContentService.createTextOutput("ok");
}
