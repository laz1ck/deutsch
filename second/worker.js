// export default {
//   async fetch(request, env) {
//     // ===== CORS =====
//     const corsHeaders = {
//       "Access-Control-Allow-Origin": "*",
//       "Access-Control-Allow-Methods": "POST, OPTIONS",
//       "Access-Control-Allow-Headers": "Content-Type",
//     };

//     // Preflight (browser OPTIONS) uchun
//     if (request.method === "OPTIONS") {
//       return new Response(null, { headers: corsHeaders });
//     }

//     // Faqat POST qabul qilamiz
//     if (request.method !== "POST") {
//       return new Response("Method Not Allowed", { status: 405, headers: corsHeaders });
//     }

//     let data;
//     try {
//       data = await request.json();
//     } catch (e) {
//       return new Response(JSON.stringify({ ok: false, error: "JSON noto‘g‘ri" }), {
//         status: 400,
//         headers: { ...corsHeaders, "Content-Type": "application/json" },
//       });
//     }

//     // ===== VALIDATION =====
//     const country = (data.country || "").toString().trim();
//     const firstName = (data.firstName || "").toString().trim();
//     const lastName = (data.lastName || "").toString().trim();
//     const phone = (data.phone || "").toString().trim();

//     if (!country) {
//       return new Response(JSON.stringify({ ok: false, error: "Davlat tanlanmagan" }), {
//         status: 400,
//         headers: { ...corsHeaders, "Content-Type": "application/json" },
//       });
//     }
//     if (!firstName || !lastName || !phone) {
//       return new Response(JSON.stringify({ ok: false, error: "Hamma maydonlarni to‘ldiring" }), {
//         status: 400,
//         headers: { ...corsHeaders, "Content-Type": "application/json" },
//       });
//     }

//     // Telefonni sodda tekshiruv (+998... yoki faqat raqam)
//     const phoneCompact = phone.replace(/\s|-/g, "");
//     if (!/^\+?\d{7,15}$/.test(phoneCompact)) {
//       return new Response(JSON.stringify({ ok: false, error: "Telefon raqam noto‘g‘ri" }), {
//         status: 400,
//         headers: { ...corsHeaders, "Content-Type": "application/json" },
//       });
//     }

//     // ===== TELEGRAM SEND =====
//     const BOT_TOKEN = env.BOT_TOKEN;
//     const CHAT_ID = env.CHAT_ID;

//     if (!BOT_TOKEN || !CHAT_ID) {
//       return new Response(JSON.stringify({ ok: false, error: "Worker env sozlanmagan (BOT_TOKEN/CHAT_ID yo‘q)" }), {
//         status: 500,
//         headers: { ...corsHeaders, "Content-Type": "application/json" },
//       });
//     }

//     const text =
//       `📝 Yangi ro‘yxatdan o‘tish\n\n` +
//       `🌍 Davlat: ${country}\n` +
//       `👤 Ism: ${firstName} ${lastName}\n` +
//       `📞 Tel: ${phone}\n`;

//     const tgUrl = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;

//     try {
//       const tgRes = await fetch(tgUrl, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           chat_id: CHAT_ID,
//           text,
//         }),
//       });

//       if (!tgRes.ok) {
//         const errText = await tgRes.text().catch(() => "");
//         return new Response(JSON.stringify({ ok: false, error: "Telegram error: " + errText }), {
//           status: 500,
//           headers: { ...corsHeaders, "Content-Type": "application/json" },
//         });
//       }

//       return new Response(JSON.stringify({ ok: true }), {
//         status: 200,
//         headers: { ...corsHeaders, "Content-Type": "application/json" },
//       });
//     } catch (e) {
//       return new Response(JSON.stringify({ ok: false, error: "Telegramga ulanib bo‘lmadi" }), {
//         status: 500,
//         headers: { ...corsHeaders, "Content-Type": "application/json" },
//       });
//     }
//   },
// };
