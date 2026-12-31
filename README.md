# رزرو کتاب با WSO2، دو عامل و دو سرور MCP

در این نمونه، عامل فهرست مشخصات کتاب را با ابزار `lookup_book` می‌خواند. اگر کتاب شناخته‌شده باشد، پیام `offer` را از طریق گذرگاه به عامل امانت می‌فرستد. عامل دوم بر مبنای موجودی اولیه تصمیم می‌گیرد. فقط ابزار `reserve_copy` می‌تواند موجودی واقعی را تغییر دهد. هر سرور یک فرایند جداگانه با ارتباط استاندارد MCP روی stdio است.

## اجرای سریع

با Node.js نسخهٔ 22.12 به بالا (آزموده‌شده با 22.23.2) در ریشهٔ پروژه اجرا کنید. در PowerShell می‌توان به‌جای npm از npm.cmd استفاده کرد.

```sh
npm ci --ignore-scripts
npm test
npm start
```

حالت پیش‌فرض برای آزمون تکرارپذیر از قواعد قطعی استفاده می‌کند. هر دو سرور MCP در این حالت هم واقعی‌اند. در چهار خط خروجی، به‌ترتیب رزرو موفق، نبود موجودی، اتمام موجودی پس از رزرو اول و شناسهٔ ناشناخته دیده می‌شود.

## اجرای دو عامل با مدل زبانی

۱. نسخهٔ CPU مناسب رایانه را از [llama.cpp b6500](https://github.com/ggml-org/llama.cpp/releases/tag/b6500) و فایل [Qwen2.5-0.5B-Instruct Q4_K_M](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf) دریافت کنید. در ویندوز فایل مدل را کنار llama-server.exe بگذارید و در همان پوشه اجرا کنید.

```powershell
.\llama-server.exe -m qwen2.5-0.5b-instruct-q4_k_m.gguf --host 127.0.0.1 --port 18081 -t 4 -c 2048
```

۲. در پنجرهٔ دوم، از ریشهٔ پروژه اجرا کنید.

```sh
npm run live
```

هر دو عامل از یک مدل، با دستورهای نقش و گزینه‌های عمل متفاوت، استفاده می‌کنند. خطای مدل باعث توقف همان درخواست می‌شود و برنامه به‌طور پنهانی به حالت قواعد برنمی‌گردد. برای اجرای API با مدل، به‌جای نمایش چهار مثال از دستور زیر استفاده کنید.

```sh
node src/http.js --live
```

بدون مدل با `npm run bus` می‌توان درخواست‌های آزمایشی را مستقیم به `http://127.0.0.1:3100/reserve` فرستاد. حالت فعال در پاسخ مشخص است.

## آزمایش از مسیر WSO2

۳. [Temurin JDK 21](https://adoptium.net/temurin/releases/?version=21) و [WSO2 MI 4.5.0](https://github.com/wso2/product-integrator-mi/releases/tag/v4.5.0) را از حالت فشرده خارج کنید. در پنجرهٔ سوم، ابتدا از ریشهٔ پروژه مسیرها را با مقادیر محلی جایگزین کنید. برای جلوگیری از تداخل از یک پوشهٔ تازهٔ MI استفاده کنید.

```powershell
$env:JAVA_HOME = 'C:\tools\jdk-21'
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
$mi = 'C:\tools\wso2mi-4.5.0'
$api = "$mi\repository\deployment\server\synapse-configs\default\api"
New-Item -ItemType Directory -Force $api | Out-Null
Copy-Item .\wso2\LibraryAPI.xml $api
Set-Location "$mi\bin"
.\micro-integrator.bat
```

۴. پس از نمایش پیام شروع، در یک پنجرهٔ دیگر از ریشهٔ پروژه اجرا کنید. آزمون به یک نمونهٔ تازه از `node src/http.js --live` نیاز دارد.

```powershell
Invoke-RestMethod http://127.0.0.1:8290/library/health
node test/integration.js
```

نمونهٔ درخواست دستی با شناسهٔ متفاوت را پس از آزمون بفرستید.

```powershell
$payload = @{requestId='B1'; member='M7'; book='AI-303'} | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8290/library/reserve -ContentType 'application/json' -Body $payload | ConvertTo-Json -Depth 9
```

برای توقف، در پنجره‌های سرویس‌ها Ctrl+C بزنید. نمونه صرفاً برای محیط آزمایشی است. موجودی و رسیدها در حافظه هستند و با پایان فرایند پاک می‌شوند. گذرگاه Node و مدل فقط روی loopback گوش می‌دهند. MI ممکن است به‌طور پیش‌فرض روی همهٔ رابط‌ها گوش بدهد. نمونه را در شبکهٔ عمومی قرار ندهید.

## ساختار و شواهد

- `wso2/LibraryAPI.xml` مسیر سلامت و ارسال درخواست به گذرگاه را تعریف می‌کند.
- `src/http.js` تبدیل پیام، کنترل اندازه و نگاشت خطا به HTTP را انجام می‌دهد.
- `src/bus.js` ثبت مقصدها، مسیریابی، کنترل هم‌زمانی و جلوگیری از پردازش دوباره را بر عهده دارد.
- `src/agents.js` تصمیم‌ها و تبادل پیام عامل‌ها را مشخص می‌کند.
- `src/catalog.js` و `src/lending.js` دو سرور MCP هستند. کلاینت مشترک در `src/mcp.js` قرار دارد.
- `evidence/startup.txt`، `evidence/tests.txt` و `evidence/live.jsonl` به‌ترتیب لاگ شروع، نتایج آزمون‌های خودکار و پاسخ‌های واقعی WSO2 در حالت مدل محلی هستند.
- مدل، جاوا، MI و node_modules جزو کد منبع نیستند. برای تکرار آزمایش آن‌ها را طبق مراحل بالا تهیه کنید.

[راهنمای Synapse](https://synapse.apache.org/userguide/config.html) · [SDK رسمی MCP](https://github.com/modelcontextprotocol/typescript-sdk) · [نمونه‌سرورهای MCP](https://github.com/modelcontextprotocol/servers) · [راهنمای اجرای MI](https://mi.docs.wso2.com/en/4.5.0/install-and-setup/install/running-the-mi/)
