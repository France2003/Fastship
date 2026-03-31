const fs = require("fs");
const p = "d:/AllProject/Logistic/src/components/FastShipChatbot.jsx";
let c = fs.readFileSync(p, "utf8");
const replacement = `<header className="flex items-center justify-between border-b border-slate-200/70 bg-white/90 px-4 py-3">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10 border border-cyan-200" />
              <div>
                <p className="text-sm font-semibold text-slate-800">{active.title}</p>
                <p className="text-xs text-slate-500">
                  Logistics Nội Địa📍 Tuyến: Toàn quốc
                  <br />
                  ✅ Cam kết: 12h-24h nhận hàng | Nguyên vẹn 100%
                  💸 Giá cước cạnh tranh - Phục vụ tận nơi
                  📩 Nhắn tin ngay để được hỗ trợ báo giá!
                </p>
              </div>
            </div>
            <div className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
              ● Online
            </div>
          </header>`;

c = c.replace(/<header className="flex items-center justify-between border-b border-slate-200\/70 bg-white\/90 px-4 py-3">[\s\S]*?<\/header>/, replacement);
fs.writeFileSync(p, c, "utf8");
