---
layout: page
title: دليل البدء
since: "1.6.0"
last_edit: "25/12/2026 - 09:27 PM"
lang: ar
direction: rtl
breadcrumb_root_url: /ar/
mainnav: docs-ar
footer: docs-ar
siteTitle: "NDS-vanilla - قالب كود المنصات"
brandSlogan: قالب كود المنصات
permalink: /ar/guides/get-started/
hero_title: البدء في تطبيق كود المنصات
hero_style: nds-flat
hero_description: "دليل عملي لإعداد قالب كود المنصات بمساعدة وكلاء البرمجة الذكية، وبناء الصفحات والتحقق منها، والانتقال إلى الإصدارات الجديدة."
breadcrumb:
  - ["أدلة الاستخدام", "/ar/guides"]
layout_class: nds-has-sideinfo
sidemenu_mode: false
---

<section id="get-started-guide" class="nds-content-section nds-sideinfo-section">
    <div class="nds-section-body">
        <aside class="nds-sideinfo nds-sticky nds-top" aria-label="في هذه الصفحة">
            <nav class="nds-toc" aria-label="جدول المحتويات" style="--toc-skeleton-rows: 15"
                data-toc-source="#get-started-guide article" data-toc-levels="h2, h3">
                <div class="nds-toc-head">
                    <span class="nds-label">في هذه الصفحة</span>
                    <h2 class="nds-toc-title nds-truncate">دمج القالب</h2>
                </div>
                <div class="nds-drawer nds-lined">
                    <ul class="nds-drawer-list"></ul>
                </div>
            </nav>
        </aside>

        <div class="nds-info-content">
            <article class="nds-prose">

                <h2 id="overview">نظرة عامة</h2>
                <p>يشرح هذا الدليل كيف تبني صفحات موقعك بقالب كود المنصات، بمساعدة وكيل برمجة ذكي. تبدأ بلصق أمر واحد، فيكتب الوكيل خطة العمل ويعرضها عليك، ثم يبني الصفحات ويفحص كل صفحة منها في المتصفح. ويلتزم في كل خطوة بقواعد <a class="nds-color" href="{{ 'ar/guides/integration-quality/' | relative_url }}">NDS IQ</a>، سواء كان يبني صفحة جديدة أو ينقل صفحة قائمة إلى القالب.</p>

                <div class="nds-alert nds-card nds-color" data-status="info" role="alert">
                    <span class="nds-feedback nds-alert-icon nds-outline">
                        <span class="nds-feedback-icon">
                            <i class="nds-icon" aria-hidden="true"></i>
                        </span>
                    </span>
                    <div class="nds-alert-content">
                        <div class="nds-alert-text">
                            <span class="nds-alert-title">تم اختباره مع Claude Code</span>
                            <p class="nds-alert-description">اجتاز NDS IQ الاختبار الكامل مع Claude Code، من البداية إلى النهاية. وقد صُمم ليعمل مع وكلاء البرمجة الآخرين أيضًا.</p>
                        </div>
                    </div>
                </div>

                <div class="nds-alert nds-card" data-status="info" role="alert">
                    <span class="nds-feedback nds-alert-icon nds-outline">
                        <span class="nds-feedback-icon">
                            <i class="nds-icon" aria-hidden="true"></i>
                        </span>
                    </span>
                    <div class="nds-alert-content">
                        <div class="nds-alert-text">
                            <span class="nds-alert-title">المتطلبات</span>
                            <ul class="nds-alert-description">
                                <li><strong>وكيل برمجة ذكي يعمل على جهازك</strong>، ويستطيع قراءة ملفات المشروع وتعديلها، مثل Claude Code أو Cursor أو Codex. أما مساعد المحادثة في المتصفح فلا يصل إلى ملفاتك.</li>
                            </ul>
                        </div>
                    </div>
                </div>

                <h3 id="browsers">دعم المتصفحات</h3>
                <p>يعمل القالب على جميع المتصفحات الحديثة، وهذه التفاصيل حسب عمر المتصفح:</p>
                <ul>
                    <li><strong>المتصفحات الصادرة منذ عام 2022</strong> (Safari 15.4 وFirefox 98): تعمل جميع المكونات. وفي Chrome وEdge تعمل جميعها منذ عام 2021 (الإصدار 88).</li>
                    <li><strong>Safari وFirefox بين أواخر 2020 و2021</strong> (Safari من 14 إلى 15.3، وFirefox من 79 إلى 97): لا تُفتح النافذة المنبثقة (Modal) ولا اللوحة الجانبية (Panel).</li>
                    <li><strong>المتصفحات قبل أواخر 2020</strong> (أقدم من Chrome 85 وSafari 14 وFirefox 79): لا يعمل فيها كود JavaScript الخاص بالقالب.</li>
                </ul>

                <h2 id="setup">1. الإعداد</h2>
                <p>تحتاج إلى الإعداد مرة واحدة فقط، في بداية المشروع. يثبّت الوكيل NDS IQ وينزّل القالب، ثم يكتب خطة العمل ويسألك كل الأسئلة التي تخص المشروع في رسالة واحدة.</p>

                <h3 id="instructions-block">أمر الإعداد</h3>
                <p>افتح جلسة جديدة مع الوكيل، والصق الأمر التالي:</p>
                <div class="nds-code">
                    <div class="nds-code-action">
                        <button class="nds-btn nds-subtle nds-copy nds-icon-only" aria-label="نسخ الأمر">
                            <i class="nds-icon nds-hgi-copy-01"></i>
                        </button>
                    </div>
                    <code class="lang-prompt">
Download the raw file to `NDS-IQ.md` at the project root using `curl` or another direct HTTP client. Do not use a web-fetch tool: it may save a re-rendered copy.
https://raw.githubusercontent.com/mazin-musleh/NDS-vanilla/refs/heads/main/_includes/NDS-IQ.md

Confirm that the file starts with `# NDS IQ`, then read it from top to bottom. This is the project's UI-layer rulebook. All NDS work runs by its rules. Set up NDS IQ in this project as its install section describes, then build the plan.
                    </code>
                </div>

                <div class="nds-alert nds-card nds-inline" data-status="warning" role="alert">
                    <span class="nds-feedback nds-alert-icon">
                        <span class="nds-feedback-icon">
                            <i class="nds-icon" aria-hidden="true"></i>
                        </span>
                    </span>
                    <div class="nds-alert-content">
                        <div class="nds-alert-text">
                            <span class="nds-alert-title">قبل اللصق</span>
                            <p class="nds-alert-description">اختر وضعًا يسمح للوكيل بتعديل الملفات، ووافق على اتصاله بالإنترنت إذا طلب ذلك.</p>
                        </div>
                    </div>
                </div>

                <p>إذا لم يتمكن الوكيل من تنزيل الملفات، فانتقل إلى <a class="nds-color" href="#manual-install">التثبيت اليدوي</a>.</p>

                <p>بعد الإعداد، تجد في مشروعك ثلاثة أشياء جديدة:</p>
                <ol>
                    <li><strong>ملف القواعد</strong> <code class="nds-inline-code lang-html">NDS-IQ.md</code> في جذر المشروع. لا تعدّله، لأن كل تحديث يستبدله بالكامل.</li>
                    <li><strong>المرساة (Anchor)</strong>، وهي فقرة قصيرة في <code class="nds-inline-code lang-html">CLAUDE.md</code> (مع Claude Code) أو <code class="nds-inline-code lang-html">AGENTS.md</code> (مع Cursor وCodex). تحفظ مسارات المشروع، وتطلب من الوكيل أن يقرأ القواعد قبل أن يعمل على القالب.</li>
                    <li><strong>قالب كود المنصات</strong> في مجلد <code class="nds-inline-code lang-html">.nds/</code>. إذا كان مشروعك يستخدم القالب من قبل، فسينزّل الوكيل الإصدار نفسه، وإلا فسينزّل أحدث إصدار.</li>
                </ol>

                <h3 id="paths">المسارات</h3>
                <p>في المرساة مساران: مجلد القالب، ومجلد الملفات الثابتة. ويستنتج الوكيل قيمة <code class="nds-inline-code lang-html">NDS_ASSETS</code> ورابط هذا المجلد من مشروعك، ثم يطلب منك تأكيدهما عند مراجعة الخطة.</p>
                <table class="nds-table nds-responsive">
                    <thead><tr><th>المتغير</th><th>الوصف</th></tr></thead>
                    <tbody>
                        <tr><td><code class="nds-inline-code lang-html">NDS_ROOT</code></td><td>مجلد القالب، والقيمة الافتراضية: <code class="nds-inline-code lang-html">.nds/</code>.</td></tr>
                        <tr><td><code class="nds-inline-code lang-html">NDS_ASSETS</code></td><td>المجلد الذي يقدّم منه تطبيقك الملفات الثابتة، مثل <code class="nds-inline-code lang-html">public/assets/</code> أو <code class="nds-inline-code lang-html">wwwroot/</code>.</td></tr>
                    </tbody>
                </table>

                <h3 id="plan-review">مراجعة الخطة</h3>
                <p>بعد ذلك يكتب الوكيل في <code class="nds-inline-code lang-html">NDS-PLAN.md</code> قائمة بصفحات مشروعك ومساراتها ومكتبات الواجهة القديمة فيه. ثم يتوقف ويرسل إليك رسالة واحدة فيها كل الأسئلة التي تخص المشروع: ما مجلد الملفات الثابتة وما رابطه؟ وكيف تُنقل الصفحات القائمة؟ وماذا يفعل بأي عمل سابق على القالب؟ وهل للموقع تسجيل في الختم الرقمي؟ وما <a class="nds-color" href="#agent-drives">وتيرة العمل</a> التي تناسبك؟ وإذا كانت في مشروعك سياسة أمان محتوى (CSP)، فسيسألك عنها أيضًا. وإجاباتك هي موافقتك على الخطة، فيبدأ الوكيل البناء بعدها.</p>

                <p>إذا لم يكتب الوكيل الخطة، فالصق الأمر التالي:</p>
                <div class="nds-code">
                    <div class="nds-code-action">
                        <button class="nds-btn nds-subtle nds-copy nds-icon-only" aria-label="نسخ الأمر">
                            <i class="nds-icon nds-hgi-copy-01"></i>
                        </button>
                    </div>
                    <code class="lang-prompt">
Inventory the project and write NDS-PLAN.md for my review.
                    </code>
                </div>

                <p>تحتاج إلى الخطة إذا كان العمل على أكثر من صفحة. وهي أيضًا ذاكرة الوكيل من جلسة إلى أخرى. أما إذا أردت تجربة صفحة واحدة، فيمكنك تجاوزها.</p>

                <h2 id="sessions">2. البناء</h2>
                <p>بعد أن توافق على الخطة، صف للوكيل ما تريده من كل صفحة: هدفها، ومحتواها، وبياناتها، وأي قيود عليها. أما طريقة البناء فتحددها قواعد NDS IQ.</p>

                <h3 id="agent-drives">وتيرة العمل</h3>
                <p>اختر إحدى الطريقتين:</p>
                <ul>
                    <li><strong>صفحة بصفحة (الافتراضي)</strong>: يعمل الوكيل على صفحة واحدة في كل مرة. يسألك عنها، ثم يبنيها ويفحصها في المتصفح ويحدّث الخطة، ولا ينتقل إلى التالية إلا بعد موافقتك.</li>
                    <li><strong>الخطة كاملة</strong>: يبني الوكيل جميع الصفحات بالإجابات الافتراضية، ثم يعرض عليك في النهاية ما قرره وما ينتظر إجابتك.</li>
                </ul>
                <p>وفي الحالتين، أنت وحدك من يعتمد الصفحات. فعندما ينتهي الوكيل من صفحة يضع عليها علامة <code class="nds-inline-code lang-html">Awaiting Verification</code> (بانتظار التحقق)، وعندما تراجعها وتوافق عليها تصبح علامتها <code class="nds-inline-code lang-html">Built and Verified</code> (تم البناء والتحقق). وينتهي العمل عندما تحمل كل الصفحات هذه العلامة.</p>

                <h3 id="verification">التحقق في المتصفح</h3>
                <p>لا تكفي قراءة الكود للتأكد من الصفحة، لذلك يفحصها الوكيل في المتصفح مرتين:</p>
                <ul>
                    <li><strong>السلوك</strong>: يحمّل الصفحة، ويقرأ رسائل وحدة التحكم (console)، ويشغّل <code class="nds-inline-code lang-js">NDS.init.audit()</code>، ثم يجرب كل ما يتفاعل معه الزائر وكل تحقق في النماذج.</li>
                    <li><strong>المظهر</strong>: يقارن الصفحة بما يشبهها من صفحات القالب، بعرض سطح المكتب وعرض الجوال، وفي الوضعين الفاتح والداكن.</li>
                </ul>

                <div class="nds-alert nds-card nds-inline" data-status="neutral" role="alert">
                    <span class="nds-feedback nds-alert-icon">
                        <span class="nds-feedback-icon">
                            <i class="nds-icon" aria-hidden="true"></i>
                        </span>
                    </span>
                    <div class="nds-alert-content">
                        <div class="nds-alert-text">
                            <span class="nds-alert-title">إذا لم يتوفر متصفح</span>
                            <p class="nds-alert-description">يحاول الوكيل أولًا أن يجهّز متصفحًا يعمل في الخلفية دون نافذة (Headless). وإذا لم ينجح، فسيعطيك قائمة بما تفحصه بنفسك، ويخبرك بما لم يتمكن من فحصه.</p>
                        </div>
                    </div>
                </div>

                <h3 id="resuming">الجلسة التالية</h3>
                <p>إذا أردت متابعة العمل في جلسة جديدة، فالصق هذا الأمر:</p>
                <div class="nds-code">
                    <div class="nds-code-action">
                        <button class="nds-btn nds-subtle nds-copy nds-icon-only" aria-label="نسخ الأمر">
                            <i class="nds-icon nds-hgi-copy-01"></i>
                        </button>
                    </div>
                    <code class="lang-prompt">
Continue: read NDS-PLAN.md and propose the next step.
                    </code>
                </div>

                <p>بعد أن تكتمل الخطة، اطلب أي تعديل بكلماتك العادية، ولا تحتاج إلى خطة جديدة. يعدّل الوكيل الصفحة ثم يعيد فحص ما تأثر منها. وإذا عدّل ملفًا مشتركًا، مثل التخطيط أو ملف أنماط المشروع، فسيعيد فحص كل الصفحات التي تستخدمه.</p>

                <p>وفي الجلسات الطويلة، يمكنك أن تطلب من الوكيل في أي وقت أن «<strong>يتبع IQ</strong>»، فيقرأ القواعد من جديد ويكمل العمل وفقها. ويفيدك هذا أيضًا إذا تجاوز الخطة، أو سألك عن شيء تجيب عنه القواعد.</p>

                <h3 id="legacy-cleanup">إزالة المكتبات القديمة</h3>
                <p>لا تستخدم صفحات القالب مكتبات الواجهة القديمة مثل jQuery أو Bootstrap. لكن الوكيل لا يحذفها من مشروعك، لأن هذا القرار لك.</p>

                <h3 id="findings-report">تقرير الملاحظات</h3>
                <p>عندما يجد الوكيل خللًا أو نقصًا في القالب، يكتبه في <code class="nds-inline-code lang-html">NDS-REPORT.md</code>. ويذكر مع كل ملاحظة إصدار القالب وإصدار القواعد والمكوّن، ومثالًا قصيرًا تظهر فيه المشكلة. راجع التقرير، ثم أرسل ما تأكدت منه إلى <a class="nds-color" href="https://github.com/mazin-musleh/NDS-vanilla/issues">GitHub Issues</a>.</p>

                <h2 id="upgrade">3. الترقية</h2>
                <p>عندما يصدر إصدار جديد، الصق هذا الأمر:</p>
                <div class="nds-code">
                    <div class="nds-code-action">
                        <button class="nds-btn nds-subtle nds-copy nds-icon-only" aria-label="نسخ الأمر">
                            <i class="nds-icon nds-hgi-copy-01"></i>
                        </button>
                    </div>
                    <code class="lang-prompt">
Upgrade the NDS template and the NDS IQ rules to the latest release of each.
                    </code>
                </div>
                <p>وبعدها يعمل الوكيل بهذا الترتيب:</p>
                <ul>
                    <li>يستبدل القالب في <code class="nds-inline-code lang-html">NDS_ROOT</code> وينسخ الملفات الثابتة الجديدة (CSS وJavaScript والخطوط) إلى <code class="nds-inline-code lang-html">NDS_ASSETS</code>.</li>
                    <li>يقرأ ملاحظات الترحيل في سجل التغييرات، ويشغّل فحص الترحيل على كل صفحة، ثم يصلح الصفحات المتأثرة وفق الخطة.</li>
                    <li>يستبدل <code class="nds-inline-code lang-html">NDS-IQ.md</code> بأحدث إصدار، إذا كانت النسخة المنشورة مختلفة عن نسختك.</li>
                    <li>يعرض عليك الميزات الجديدة التي قد تفيد مشروعك.</li>
                </ul>
                <p>وإذا كتبت «update NDS» فقط، يفحص الوكيل القالب والقواعد، ثم يسألك: هل تريد تحديث القالب، أم القواعد، أم كليهما؟ أما إذا ذكرت القالب وحده، فسيقترح عليك القواعد الأحدث وينتظر موافقتك.</p>
                <p>ولا تتغير المرساة ولا المسارات بعد الترقية. وإذا أردت أن تفحص صفحة بنفسك، فراجع دليل <a class="nds-color" href="{{ 'guides/migration' | relative_url }}">الترحيل</a>.</p>

                <h3 id="update-rules">تحديث القواعد</h3>
                <p>إذا أردت تحديث القواعد وحدها، فالصق هذا الأمر:</p>
                <div class="nds-code">
                    <div class="nds-code-action">
                        <button class="nds-btn nds-subtle nds-copy nds-icon-only" aria-label="نسخ الأمر">
                            <i class="nds-icon nds-hgi-copy-01"></i>
                        </button>
                    </div>
                    <code class="lang-prompt">
Update the NDS IQ rules file to the latest revision.
                    </code>
                </div>
                <p>يستبدل الوكيل <code class="nds-inline-code lang-html">NDS-IQ.md</code> إذا كانت النسخة المنشورة مختلفة عن نسختك. وإذا كان قالبك أقدم من الإصدار 2.0، فسيثبّت الوكيل إصدار القواعد v3.2، لأنه آخر إصدار لتلك القوالب.</p>

                <h2 id="manual-install">التثبيت اليدوي (اختياري)</h2>
                <p>ينفّذ الوكيل هاتين الخطوتين أثناء الإعداد، فلا تحتاج إليهما إلا إذا لم يتمكن من تنزيل الملفات.</p>

                <p><strong>الخطوة 1. تثبيت القالب.</strong> نزّل <code class="nds-inline-code lang-html">nds-vanilla-template-v{{ site.latest_release }}.zip</code> من <a class="nds-color" href="{{ site.repository_url }}/releases/latest">GitHub Releases</a>، وفك ضغطه في مجلد <code class="nds-inline-code lang-html">.nds/</code> في جذر المشروع، ثم أضف هذا المجلد إلى <code class="nds-inline-code lang-html">.gitignore</code>. وتأكد من أن <code class="nds-inline-code lang-html">NDS-INDEX.md</code> موجود داخل <code class="nds-inline-code lang-html">.nds/</code> مباشرة، وليس في مجلد فرعي باسم الإصدار.</p>
                <p>ثم أضف الملفات المصدرية التي يقرأ منها الوكيل كود المكونات وإرشاداتها. نزّل <strong>Source code (zip)</strong> من صفحة الإصدار نفسها، وانسخ إلى <code class="nds-inline-code lang-html">.nds/_source/</code> المجلدات والملفات المذكورة في قسم <em>Install</em> من <code class="nds-inline-code lang-html">NDS-INDEX.md</code>.</p>
                <p>القالب للقراءة فقط: انسخ منه ما تحتاجه، ولا تعدّله.</p>
                <div class="nds-code">
                    <div class="nds-code-action">
                        <button class="nds-btn nds-subtle nds-copy nds-icon-only" aria-label="نسخ مثال الكود">
                            <i class="nds-icon nds-hgi-copy-01"></i>
                        </button>
                    </div>
                    <code class="lang-markdown">
.nds/
├── README.md          - Overview and entry-point documentation
├── NDS-INDEX.md       - Map from each need to this release's files
├── nds-verify.mjs     - Script for the browser checks
├── _site/             - Compiled documentation and runtime assets
│   ├── components/    - Built doc pages, the visual reference
│   └── assets/        - Runtime CSS, JS, fonts, and i18n
├── _source/           - Source files and catalogs (you add it, see above)
├── CHANGELOG.md       - Release history and migration notes
└── LICENSE            - License terms
                    </code>
                </div>

                <p><strong>الخطوة 2. تثبيت القواعد.</strong> احفظ القواعد التالية كما هي في ملف باسم <code class="nds-inline-code lang-html">NDS-IQ.md</code> في جذر المشروع. ثم أضف المرساة إلى ملف الوكيل، وستجد نصها في قسم <em>This file</em> من القواعد، واكتب فيها قيمة <code class="nds-inline-code lang-html">NDS_ASSETS</code>.</p>
{%- capture _instr %}{% include NDS-IQ.md %}{% endcapture %}
{%- assign _iq_parts = _instr | split: 'instructions v' %}
{%- assign _iq_v = _iq_parts[1] | split: ')' | first %}
                <div class="nds-code nds-expandable">
                    <span class="nds-code-tags lang-markdown">
                        <span class="nds-tag nds-gray nds-xs nds-code-lang lang-markdown"><span class="nds-label">Markdown</span></span>
                        <span class="nds-tag nds-green nds-xs"><span class="nds-label">IQ v{{ _iq_v }}</span></span>
                    </span>
                    <div class="nds-code-action">
                        <button class="nds-btn nds-subtle nds-copy nds-icon-only" aria-label="نسخ تعليمات NDS IQ">
                            <i class="nds-icon nds-hgi-copy-01"></i>
                        </button>
                    </div>
                    <div class="nds-expandable-content">
                        <code class="lang-markdown">
{{ _instr | strip | escape }}
                        </code>
                    </div>
                </div>

            </article>
        </div>
    </div>
</section>
