# یادداشت منابع و مقایسهٔ ESBها

برای هر ابزار، منبع اصلی را برای مشخصات محصول و یک PDF تکمیلی را برای درک معماری بخوانید. در صورت محدودیت دسترسی به وب‌سایت شرکت، مخزن‌های رسمی در GitHub نیز در دسترس‌اند. نمونه‌های تاریخی به نسخه‌های قدیمی‌تر مربوط‌اند.

## Apache Synapse

پیام ورودی از طریق یک توالی به میانجی‌ها و سپس مقصد می‌رسد. توالی خطا برای کنترل شکست فراخوانی مناسب است. پیاده‌سازی این تمرین به‌جای خواندن تمام زبان XML از چند تابع جاوااسکریپت و یک فهرست مقصد استفاده می‌کند.

- [معرفی و پروتکل‌ها](https://synapse.apache.org/)
- [راهنمای پیکربندی و توالی‌ها](https://synapse.apache.org/userguide/config.html)
- [نمونهٔ اجرایی](https://synapse.apache.org/userguide/quick_start.html)
- [مخزن و مجوز](https://github.com/apache/synapse)
- [پژوهش دانشگاه اشتوتگارت، قسمت معماری Synapse، صفحهٔ ۵۵ PDF](https://www2.informatik.uni-stuttgart.de/bibliothek/ftp/medoc.ustuttgart_fi/DIP-3480/DIP-3480.pdf#page=55)

## WSO2 Micro Integrator

API رزرو به رابط داخلی روی درگاه ۳۱۰۰ متصل است. فایل XML مسیر هر فراخوانی را از منطق رزرو جدا می‌کند. تغییر آدرس داخلی بدون تغییر نشانی‌ای که درخواست‌کننده استفاده می‌کند ممکن است. MI را می‌توان با یک بستهٔ جاوا به‌صورت محلی اجرا کرد.

- [توضیح معماری ESB در مستندات WSO2 روی GitHub](https://github.com/wso2/docs-ei/blob/master/en/micro-integrator/docs/overview/introduction.md)
- [راهنمای اجرای MI](https://mi.docs.wso2.com/en/4.5.0/install-and-setup/install/running-the-mi/)
- [مخزن و مجوز](https://github.com/wso2/product-integrator-mi) و [انتشار ۴٫۵](https://github.com/wso2/product-integrator-mi/releases/tag/v4.5.0)
- [تاریخچهٔ MI، اسلاید ۴ PDF](https://wso2.com/files/wso2con2025/slides/new-experiences-of-micro-integrator.pdf#page=4)
- [الگوهای یکپارچه‌سازی سازمانی در WSO2 ESB، فایل PDF](https://wso2.com/wso2_resources/wso2-whitepaper-enterprise-integration-patterns-with-wso2-esb.pdf)

## Mule ESB

در Mule دریافت داده، تبدیل پیام و فراخوانی مقصدها در قالب جریان تعریف می‌شود. برای ارزیابی هزینه باید بین هستهٔ آزاد Mule Kernel و امکانات اشتراکی محصول تفاوت گذاشت. گزارش MITRE نمونهٔ واسطهٔ وام را برای ردیابی مسیر پیام در این محصول شرح می‌دهد.

- [هسته و مجوز CPAL](https://developer.mulesoft.com/download-mule-esb-runtime/)
- [مدل مجوزها](https://developer.mulesoft.com/mulesoft-products-and-licensing/)
- [مخزن نسخهٔ جامعه](https://github.com/mulesoft/mule)
- [نمونهٔ کاربرد Mule در راهنمای MITRE، صفحهٔ ۱۹ PDF](https://www.mitre.org/sites/default/files/publications/practical-provenance-guide-MP100128.pdf#page=19)

## روش مقایسهٔ جامعه

داده‌های عمومی GitHub در ۲۰۲۶/۱۲/۳۱ ثبت شدند. هر ردیف فقط یک مخزن را نشان می‌دهد. اندازهٔ جامعه در انجمن‌های پشتیبانی یا مخزن‌های دیگر در این شاخص وارد نشده است.

| مخزن | stargazers_count | forks_count |
|---|---:|---:|
| [apache/synapse](https://api.github.com/repos/apache/synapse) | 86 | 67 |
| [wso2/product-integrator-mi](https://api.github.com/repos/wso2/product-integrator-mi) | 293 | 310 |
| [mulesoft/mule](https://api.github.com/repos/mulesoft/mule) | 500 | 688 |

این اعداد متغیرند. ارزیابی دشواری راه‌اندازی و نگهداری در گزارش، قضاوت کیفی بر اساس تعداد اجزای قابل پیکربندی و بار عملیاتی است. فقط WSO2 در آزمایش نصب و اجرا شد.
