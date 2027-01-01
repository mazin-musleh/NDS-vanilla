---
layout: page
title: دليل البدء
since: "1.6.0"
last_edit: "01/01/2027 - 07:07 PM"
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
            <nav class="nds-toc" aria-label="جدول المحتويات" style="--toc-skeleton-rows: 20"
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
                <p>يشرح هذا الدليل طريقة بناء صفحات الموقع بقالب كود المنصات، بمساعدة وكيل برمجة ذكي. يبدأ العمل بلصق أمر واحد، فيكتب الوكيل خطة العمل ويعرضها على المطور، ثم يبني الصفحات ويفحص كل صفحة منها في المتصفح. ويلتزم في كل خطوة بقواعد <a class="nds-color" href="{{ 'ar/guides/integration-quality/' | relative_url }}">NDS IQ</a>، سواء كان يبني صفحة جديدة أو ينقل صفحة قائمة إلى القالب.</p>
                <p>أما دور المطور فأربع خطوات:</p>
                <ol>
                    <li><a class="nds-color" href="#instructions-block">لصق أمر الإعداد</a>.</li>
                    <li><a class="nds-color" href="#plan-review">الإجابة عن أسئلة الوكيل</a> عن المشروع، وبها تتم الموافقة على الخطة.</li>
                    <li><a class="nds-color" href="#sessions">مراجعة كل صفحة</a> يبنيها الوكيل، ثم اعتمادها.</li>
                    <li><a class="nds-color" href="#upgrade">الترقية</a> بأمر واحد عند توفر إصدار جديد.</li>
                </ol>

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
                            <p class="nds-alert-description"><strong>وكيل برمجة ذكي يعمل على جهاز المطور</strong>، ويستطيع قراءة ملفات المشروع وتعديلها، مثل Claude Code أو Cursor أو Codex. أما مساعد المحادثة في المتصفح فلا يصل إلى ملفات المشروع.</p>
                        </div>
                    </div>
                </div>

                <h2 id="setup">1. الإعداد</h2>
                <p>يجري الإعداد مرة واحدة فقط، في بداية المشروع. يثبّت الوكيل NDS IQ وينزّل القالب، ثم يكتب خطة العمل ويطرح كل الأسئلة التي تخص المشروع في رسالة واحدة.</p>

                <h3 id="instructions-block">أمر الإعداد</h3>
                <div class="nds-alert nds-card nds-inline" data-status="warning" role="alert">
                    <span class="nds-feedback nds-alert-icon">
                        <span class="nds-feedback-icon">
                            <i class="nds-icon" aria-hidden="true"></i>
                        </span>
                    </span>
                    <div class="nds-alert-content">
                        <div class="nds-alert-text">
                            <span class="nds-alert-title">قبل اللصق</span>
                            <p class="nds-alert-description">يحتاج الوكيل إلى وضع يسمح له بتعديل الملفات، وإلى الموافقة على اتصاله بالإنترنت إذا طلب ذلك.</p>
                        </div>
                    </div>
                </div>

                <p>للإعداد، يمكن استخدام هذا الأمر في جلسة جديدة مع الوكيل:</p>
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

                <p>إذا لم يتمكن الوكيل من تنزيل الملفات، فيمكن استخدام <a class="nds-color" href="#manual-install">التثبيت اليدوي</a>.</p>

                <p>بعد الإعداد، تظهر في المشروع ثلاثة أشياء جديدة:</p>
                <ol>
                    <li><strong>ملف القواعد</strong> <code class="nds-inline-code lang-html">NDS-IQ.md</code> في جذر المشروع. وهو للقراءة فقط، لأن كل تحديث يستبدله بالكامل.</li>
                    <li><strong>المرساة (Anchor)</strong>، وهي فقرة قصيرة في <code class="nds-inline-code lang-html">CLAUDE.md</code> (مع Claude Code) أو <code class="nds-inline-code lang-html">AGENTS.md</code> (مع Cursor وCodex). تحفظ مسارات المشروع، وتطلب من الوكيل أن يقرأ القواعد قبل أن يعمل على القالب.</li>
                    <li><strong>قالب كود المنصات</strong> في مجلد <code class="nds-inline-code lang-html">.nds/</code>. إذا كان المشروع يستخدم القالب من قبل، فسينزّل الوكيل الإصدار نفسه، وإلا فسينزّل أحدث إصدار.</li>
                </ol>

                <h3 id="plan-review">مراجعة الخطة</h3>
                <p>بعد ذلك يكتب الوكيل في <code class="nds-inline-code lang-html">NDS-PLAN.md</code> قائمة بصفحات المشروع ومساراتها ومكتبات الواجهة القديمة فيه. ثم يتوقف ويرسل رسالة واحدة فيها كل الأسئلة التي تخص المشروع، ومع كل سؤال إجابة مقترحة:</p>
                <ul>
                    <li><strong>مجلد الملفات الثابتة</strong>: ما المجلد الذي يقدّم منه التطبيق هذه الملفات؟ وما رابطه؟</li>
                    <li><strong>الصفحات القائمة</strong>: إذا كانت في المشروع صفحات من قبل، فكيف تُنقل إلى القالب؟</li>
                    <li><strong>العمل السابق على القالب</strong>: إن وُجد، فما الذي يبقى منه وما الذي يُبنى من جديد؟</li>
                    <li><strong>الختم الرقمي</strong>: هل للموقع تسجيل فيه؟</li>
                    <li><strong>وتيرة العمل</strong>: <a class="nds-color" href="#agent-drives">صفحة بصفحة، أم الخطة كاملة</a>؟</li>
                    <li><strong>سياسة أمان المحتوى (CSP)</strong>: لا يسأل عنها الوكيل إلا إذا كانت موجودة في المشروع.</li>
                </ul>
                <p>والإجابة عن هذه الأسئلة هي الموافقة على الخطة، فيبدأ الوكيل البناء بعدها.</p>

                <p>إذا لم يكتب الوكيل الخطة، فيمكن استخدام هذا الأمر:</p>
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

                <p>الخطة ضرورية إذا كان العمل على أكثر من صفحة. وهي أيضًا ذاكرة الوكيل من جلسة إلى أخرى. أما تجربة صفحة واحدة، فيمكن أن تبدأ من دونها.</p>

                <h3 id="paths">المسارات</h3>
                <p>في المرساة مساران: مجلد القالب، ومجلد الملفات الثابتة. ويستنتج الوكيل قيمة <code class="nds-inline-code lang-html">NDS_ASSETS</code> ورابط هذا المجلد من المشروع، ثم يطلب تأكيدهما عند مراجعة الخطة.</p>
                <table class="nds-table nds-responsive">
                    <thead><tr><th>المتغير</th><th>الوصف</th></tr></thead>
                    <tbody>
                        <tr><td><code class="nds-inline-code lang-html">NDS_ROOT</code></td><td>مجلد القالب، والقيمة الافتراضية: <code class="nds-inline-code lang-html">.nds/</code>.</td></tr>
                        <tr><td><code class="nds-inline-code lang-html">NDS_ASSETS</code></td><td>المجلد الذي يقدّم منه التطبيق الملفات الثابتة، مثل <code class="nds-inline-code lang-html">public/assets/</code> أو <code class="nds-inline-code lang-html">wwwroot/</code>.</td></tr>
                    </tbody>
                </table>

                <h2 id="sessions">2. البناء</h2>
                <p>بعد الموافقة على الخطة، يصف المطور للوكيل المطلوب من كل صفحة: هدفها، ومحتواها، وبياناتها، وأي قيود عليها. أما طريقة البناء فتحددها قواعد NDS IQ.</p>
                <p>مثال على الطلب:</p>
                <blockquote>ابنِ صفحة التواصل. تعرض الصفحة العنوان وأوقات العمل، ونموذجًا فيه الاسم والبريد الإلكتروني والرسالة. ويرسل النموذج بياناته إلى <span dir="ltr">/api/contact</span>.</blockquote>

                <h3 id="agent-drives">وتيرة العمل</h3>
                <p>للعمل طريقتان:</p>
                <ul>
                    <li><strong>صفحة بصفحة (الافتراضي)</strong>: يعمل الوكيل على صفحة واحدة في كل مرة. يسأل عنها، ثم يبنيها ويفحصها في المتصفح ويحدّث الخطة، ولا ينتقل إلى التالية إلا بعد موافقة المطور.</li>
                    <li><strong>الخطة كاملة</strong>: يبني الوكيل جميع الصفحات بالإجابات الافتراضية، ثم يعرض في النهاية ما قرره وما ينتظر إجابة المطور.</li>
                </ul>
                <p>وفي الحالتين، لا يعتمد الصفحات إلا المطور. فعندما ينتهي الوكيل من صفحة يضع عليها علامة <code class="nds-inline-code lang-html">Awaiting Verification</code> (بانتظار التحقق)، وعندما يراجعها المطور ويوافق عليها تصبح علامتها <code class="nds-inline-code lang-html">Built and Verified</code> (تم البناء والتحقق). وينتهي العمل عندما تحمل كل الصفحات هذه العلامة.</p>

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
                            <p class="nds-alert-description">يحاول الوكيل أولًا أن يجهّز متصفحًا يعمل في الخلفية دون نافذة (Headless). وإذا لم ينجح، فسيقدم قائمة بما يحتاج إلى فحص يدوي، ويذكر ما لم يتمكن من فحصه.</p>
                        </div>
                    </div>
                </div>

                <h3 id="resuming">الجلسة التالية</h3>
                <p>لمتابعة العمل في جلسة جديدة، يمكن استخدام هذا الأمر:</p>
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

                <h3 id="later-changes">التعديلات اللاحقة</h3>
                <p>بعد أن تكتمل الخطة، يمكن طلب أي تعديل بكلمات عادية، دون خطة جديدة. يعدّل الوكيل الصفحة ثم يعيد فحص ما تأثر منها. وإذا عدّل ملفًا مشتركًا، مثل التخطيط أو ملف أنماط المشروع، فسيعيد فحص كل الصفحات التي تستخدمه.</p>

                <h3 id="follow-iq">العودة إلى القواعد</h3>
                <p>في الجلسات الطويلة، يمكن أن يطلب المطور من الوكيل في أي وقت أن «<strong>يتبع IQ</strong>»، فيقرأ القواعد من جديد ويكمل العمل وفقها. ويفيد هذا أيضًا إذا تجاوز الوكيل الخطة، أو سأل عن شيء تجيب عنه القواعد.</p>

                <h3 id="legacy-cleanup">إزالة المكتبات القديمة</h3>
                <p>لا تستخدم صفحات القالب مكتبات الواجهة القديمة مثل jQuery أو Bootstrap. لكن الوكيل لا يحذفها من المشروع، لأن هذا قرار المطور.</p>

                <h3 id="findings-report">تقرير الملاحظات</h3>
                <p>عندما يجد الوكيل خللًا أو نقصًا في القالب، يكتبه في <code class="nds-inline-code lang-html">NDS-REPORT.md</code>. ويذكر مع كل ملاحظة إصدار القالب وإصدار القواعد والمكوّن، ومثالًا قصيرًا تظهر فيه المشكلة. وبعد مراجعة التقرير، يمكن إرسال الملاحظات المؤكدة إلى <a class="nds-color" href="https://github.com/mazin-musleh/NDS-vanilla/issues">GitHub Issues</a>.</p>

                <h2 id="upgrade">3. الترقية</h2>
                <p>عند توفر إصدار جديد، يمكن استخدام هذا الأمر للترقية:</p>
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
                    <li>يستبدل <code class="nds-inline-code lang-html">NDS-IQ.md</code> بأحدث إصدار، إذا كانت النسخة المنشورة مختلفة عن نسخة المشروع.</li>
                    <li>يعرض الميزات الجديدة التي قد تفيد المشروع.</li>
                </ul>
                <p>وإذا كان الطلب «update NDS» فقط، يفحص الوكيل القالب والقواعد، ثم يسأل: هل المطلوب تحديث القالب، أم القواعد، أم كليهما؟ أما إذا كان الطلب عن القالب وحده، فسيقترح الوكيل القواعد الأحدث وينتظر الموافقة.</p>
                <p>ولا تتغير المرساة ولا المسارات بعد الترقية. والفحص اليدوي لأي صفحة موضح في دليل <a class="nds-color" href="{{ 'guides/migration' | relative_url }}">الترحيل</a>.</p>

                <h3 id="update-rules">تحديث القواعد</h3>
                <p>لتحديث القواعد وحدها، يمكن استخدام هذا الأمر:</p>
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
                <p>يستبدل الوكيل <code class="nds-inline-code lang-html">NDS-IQ.md</code> إذا كانت النسخة المنشورة مختلفة عن نسخة المشروع. وإذا كان القالب أقدم من الإصدار 2.0، فسيثبّت الوكيل إصدار القواعد v3.2، لأنه آخر إصدار لتلك القوالب.</p>

                <h2 id="browsers">دعم المتصفحات</h2>
                <p>يعمل القالب على جميع المتصفحات الحديثة، وهذه التفاصيل حسب عمر المتصفح:</p>
                <ul>
                    <li><strong>المتصفحات الصادرة منذ عام 2022</strong> (Safari 15.4 وFirefox 98): تعمل جميع المكونات. وفي Chrome وEdge تعمل جميعها منذ عام 2021 (الإصدار 88).</li>
                    <li><strong>Safari وFirefox بين أواخر 2020 و2021</strong> (Safari من 14 إلى 15.3، وFirefox من 79 إلى 97): لا تُفتح النافذة المنبثقة (Modal) ولا اللوحة الجانبية (Panel).</li>
                    <li><strong>المتصفحات الأقدم من أواخر 2020</strong> (قبل Chrome 85 وSafari 14 وFirefox 79): لا يعمل فيها كود JavaScript الخاص بالقالب.</li>
                </ul>

                <h2 id="manual-install">التثبيت اليدوي (اختياري)</h2>
                <p>ينفّذ الوكيل هذه الخطوات أثناء الإعداد، فلا حاجة إليها إلا إذا لم يتمكن من تنزيل الملفات.</p>

                <h3 id="manual-template">الخطوة 1. تثبيت القالب</h3>
                <ol>
                    <li>تنزيل <code class="nds-inline-code lang-html">nds-vanilla-template-v{{ site.latest_release }}.zip</code> من <a class="nds-color" href="{{ site.repository_url }}/releases/latest">GitHub Releases</a>.</li>
                    <li>فك ضغط الملف في مجلد <code class="nds-inline-code lang-html">.nds/</code> في جذر المشروع. ويجب أن يكون <code class="nds-inline-code lang-html">NDS-INDEX.md</code> داخل <code class="nds-inline-code lang-html">.nds/</code> مباشرة، وليس في مجلد فرعي باسم الإصدار.</li>
                    <li>إضافة <code class="nds-inline-code lang-html">.nds/</code> إلى <code class="nds-inline-code lang-html">.gitignore</code>.</li>
                    <li>تنزيل <strong>Source code (zip)</strong> من صفحة الإصدار نفسها، ثم نسخ المجلدات والملفات المذكورة في قسم <em>Install</em> من <code class="nds-inline-code lang-html">NDS-INDEX.md</code> إلى <code class="nds-inline-code lang-html">.nds/_source/</code>. ومنها يقرأ الوكيل كود المكونات وإرشاداتها.</li>
                </ol>
                <p>القالب للقراءة فقط: يمكن النسخ منه، ولا يصح تعديله.</p>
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

                <h3 id="manual-rules">الخطوة 2. تثبيت القواعد</h3>
                <p>تبدأ هذه الخطوة بحفظ القواعد التالية كما هي في ملف باسم <code class="nds-inline-code lang-html">NDS-IQ.md</code> في جذر المشروع، ثم إضافة المرساة إلى ملف الوكيل. ونص المرساة في قسم <em>This file</em> من القواعد، وتجب كتابة قيمة <code class="nds-inline-code lang-html">NDS_ASSETS</code> فيها.</p>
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

                <h3 id="manual-plan">الخطوة 3. بدء الخطة</h3>
                <p>بعد ذلك يمكن فتح جلسة جديدة مع الوكيل، ولصق أمر كتابة الخطة الموجود في قسم <a class="nds-color" href="#plan-review">مراجعة الخطة</a>.</p>

            </article>
        </div>
    </div>
</section>
