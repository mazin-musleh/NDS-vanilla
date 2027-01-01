---
layout: page
title: الترحيل
since: "2.0.0"
last_edit: "01/01/2027 - 05:22 PM"
permalink: /ar/guides/migration/
hero_title: الترحيل
hero_style: nds-flat
hero_description: "كل اسم غيّره إصدار من القالب أو حذفه أو سيحذفه لاحقًا، مثل classes والسمات والأحداث والإعدادات، مع ما يُكتب بدلًا منه."
breadcrumb:
  - ["أدلة الاستخدام", "/ar/guides"]
layout_class: nds-has-sideinfo
sidemenu_mode: false
---

<section id="migration-guide" class="nds-content-section nds-sideinfo-section">
    <div class="nds-section-body">
        <aside class="nds-sideinfo nds-sticky nds-top" aria-label="في هذه الصفحة">
            <nav class="nds-toc" aria-label="جدول المحتويات" style="--toc-skeleton-rows: 8"
                data-toc-source="#migration-guide article" data-toc-levels="h2, h3">
                <div class="nds-toc-head">
                    <span class="nds-label">في هذه الصفحة</span>
                    <h2 class="nds-toc-title nds-truncate">الترحيل</h2>
                </div>
                <div class="nds-drawer nds-lined">
                    <ul class="nds-drawer-list"></ul>
                </div>
            </nav>
        </aside>

        <div class="nds-info-content">
            <article>
                {%- comment %} Prose wraps the text only: its hr and list rules would restyle the filter menu. {% endcomment %}
                <div class="nds-prose">
                    <h2 id="overview">نظرة عامة</h2>
                    <p>بعد ترقية القالب، قد تبقى في صفحات الموقع أسماء قديمة توقفت عن العمل، أو ستتوقف مع الإصدار الرئيسي القادم. يجمع هذا الدليل هذه الأسماء كلها مع ما يُكتب بدلًا منها، ويشرح كيفية العثور عليها في الصفحات. ويقرأ <a class="nds-color" href="{{ 'core/audit' | relative_url }}">Audit</a> القائمة نفسها، ولذلك يتفق الدليل والفحص دائمًا.</p>

                    <h2 id="changed-names">1. الأسماء التي تغيرت</h2>
                    <p>يمكن تصفية الجدول لعرض الإصدارات التي صدرت بعد إصدار الموقع، أو البحث عن اسم محدد. أما عمود «الحل» فمكتوب بالإنجليزية، وهو النص نفسه الذي يعرضه الفحص.</p>
                </div>
{%- assign releases = site.data.migrations | group_by: "since" | map: "name" %}
                <div class="nds-toolbar">
                    <div class="nds-toolbar-row">
                        <div class="nds-toolbar-start">
                            <span class="nds-toolbar-text" data-paged-target="migration-rows">
                                الأسماء <b data-paged-from>1</b>&ndash;<b data-paged-to>{{ site.data.migrations | size | at_most: 25 }}</b> من <b data-paged-count>{{ site.data.migrations | size }}</b>
                            </span>
                        </div>
                    </div>
                    <div class="nds-toolbar-row">
                        <div class="nds-form-container nds-search-box" data-filter-target="migration-rows">
                            <div class="nds-search-content">
                                <div class="nds-form-control">
                                    <i class="nds-icon nds-hgi-search-01" aria-hidden="true"></i>
                                    <input type="text" class="nds-search-input" placeholder="البحث في الأسماء والحلول">
                                    <div class="nds-form-action">
                                        <button class="nds-btn nds-subtle nds-clear nds-icon-only" hidden aria-label="مسح البحث" data-i18n-aria-label="form.clear_search"><i class="nds-icon nds-hgi-cancel-01" aria-hidden="true"></i></button>
                                    </div>
                                </div>
                                <button class="nds-btn nds-primary nds-search-btn" type="button">
                                    <i class="nds-icon nds-hgi-search-01" aria-hidden="true"></i>
                                    <span class="nds-label" data-hidden="sm sr" data-i18n="filter.search">بحث</span>
                                </button>
                            </div>
                        </div>
                        <div class="nds-dropmenu nds-filter" data-filter-target="migration-rows">
                            <button class="nds-btn nds-neutral nds-menu-btn nds-filter-btn nds-dropmenu-trigger">
                                <i class="nds-icon nds-hgi-filter"></i>
                                <span class="nds-label" data-hidden="sm sr" data-i18n="filter.filter">تصفية</span>
                            </button>
                            <div class="nds-dropmenu-menu" hidden>
                                <div class="nds-dropmenu-scroll">
                                    <div data-filter="release" data-filter-type="checkbox" data-filter-legend="الإصدار"
                                        data-filter-values='{{ releases | jsonify }}' data-no-auto-close>
                                    </div>
                                    <hr class="nds-divider">
                                    <div data-filter="change" data-filter-type="checkbox" data-filter-legend="التغيير"
                                        data-filter-values='{"renamed":"له اسم جديد","removed":"محذوف","deprecated":"سيحذف لاحقًا"}' data-no-auto-close>
                                    </div>
                                    <hr class="nds-divider">
                                    <div data-filter="kind" data-filter-type="checkbox" data-filter-legend="النوع"
                                        data-filter-values='{"class":"class","attribute":"سمة","id":"id","property":"خاصية CSS مخصصة","global":"إعداد window","event":"حدث","param":"متغير في الرابط","api":"واجهة JavaScript","file":"ملف","storage":"مفتاح تخزين"}' data-no-auto-close>
                                    </div>
                                </div>
                                <div class="nds-dropmenu-footer">
                                    <hr class="nds-divider">
                                    <div class="nds-dropmenu-action">
                                        <button class="nds-btn nds-secondary nds-dropmenu-item" type="button"
                                            data-filter-action="clear" data-no-auto-close>
                                            <span class="nds-label" data-i18n="filter.reset">إعادة تعيين</span>
                                        </button>
                                        <button class="nds-btn nds-primary nds-dropmenu-item" type="button"
                                            data-filter-action="apply">
                                            <span class="nds-label" data-i18n="filter.apply">تطبيق</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="nds-toolbar-row">
                        <div class="nds-toolbar-start">
                            <div class="nds-filter-applied" data-filter-target="migration-rows" hidden>
                                <span class="nds-label" data-i18n="filter.applied_filters">التصفيات المطبقة:</span>
                                <div class="nds-chips"></div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="nds-block">
                    <div class="nds-table-wrapper nds-doc-table">
                        <table id="migration-table" class="nds-table nds-compact">
                            <thead>
                                <tr><th style="width: 35%">الاسم</th><th>الإصدار</th><th>التغيير</th><th>الحل</th></tr>
                            </thead>
                            <tbody id="migration-rows" class="nds-paged-content" data-filter-items="tr" style="--per-page:25;">
{%- for r in site.data.migrations %}
                                <tr class="nds-page-item"><td><code class="nds-inline-code" dir="ltr" style="white-space: normal">{{ r.name | escape | replace: ".", ".<wbr>" }}</code><br><small><span data-filter="kind" data-filter-value="{{ r.kind }}">{%- case r.kind -%}{%- when "class" -%}class{%- when "attribute" -%}سمة{%- when "id" -%}id{%- when "property" -%}خاصية CSS مخصصة{%- when "global" -%}إعداد window{%- when "event" -%}حدث{%- when "param" -%}متغير في الرابط{%- when "api" -%}واجهة JavaScript{%- when "file" -%}ملف{%- when "storage" -%}مفتاح تخزين{%- endcase -%}</span>{% if r.scope %}{% assign first = r.scope | slice: 0 %}، {% if first == "&" %}على{% else %}داخل{% endif %} <code class="nds-inline-code" dir="ltr" style="white-space: normal">{{ r.scope | remove_first: "&" | escape }}</code>{% endif %}</small></td><td><span data-filter="release">{{ r.since }}</span></td><td><span data-filter="change" data-filter-value="{{ r.status }}">{%- case r.status -%}{%- when "renamed" -%}له اسم جديد{%- when "removed" -%}محذوف{%- when "deprecated" -%}سيحذف لاحقًا{%- endcase -%}</span>{% if r.inert %}<br><small>لم يكن له أثر</small>{% endif %}</td><td lang="en" dir="ltr" style="overflow-wrap: anywhere">{{ r.fix | escape }}</td></tr>
{%- endfor %}
                            </tbody>
                        </table>
                    </div>
                </div>
                <nav class="nds-pagination nds-block" data-auto-pagination="migration-rows" aria-label="صفحات الأسماء التي تغيرت"></nav>

                <div class="nds-prose nds-block">
                    <h3 id="change-types">أنواع التغيير</h3>
                    <p>إذا كان للاسم القديم اسم جديد، فالجديد يؤدي العمل نفسه. أما الاسم المحذوف فلا بديل مباشرًا له، ويوضح عمود «الحل» ما يلزم. وكلاهما لا يعمل الآن، ولذلك يعدّه الفحص خطأ. والاسم الذي «سيحذف لاحقًا» ما زال يعمل، لكن الإصدار الرئيسي القادم سيحذفه، فيكتفي الفحص بملاحظة، ويمكن استبداله في الوقت المناسب. وفي الجدول أيضًا خصائص كُتب تحتها «لم يكن له أثر»، لأن القالب لم يقرأها في أي إصدار، فلا يتعطل شيء بسببها. ويذكر الحل الخاصية التي تؤدي الغرض.</p>

                    <h3 id="scope">نطاق التغيير</h3>
                    <p>بعض الأسماء تغيرت في مكوّن واحد فقط. ويظهر تحت كل اسم نوعه، ومعه مكان التغيير إذا كان محددًا: كلمة «على» تعني العنصر نفسه، وكلمة «داخل» تعني العنصر أو أي عنصر يحتويه. فمثلًا، حُذف <code class="nds-inline-code">nds-green</code> من الأقسام، وبقي لونًا للوسوم (Tags).</p>

                    <h3 id="behavior-changes">تغييرات في طريقة العمل</h3>
                    <p>لا يضم الجدول إلا الأسماء. أما الجزء الذي بقي اسمه وتغيرت طريقة عمله، فتفاصيله في الأقسام التي يبدأ عنوانها بعبارة "Migrating from" في <a class="nds-color" href="https://github.com/mazin-musleh/NDS-vanilla/blob/main/CHANGELOG.md">سجل التغييرات</a>. ويلزم قراءة هذه الأقسام كلها، من إصدار الموقع الحالي إلى الإصدار الجديد.</p>

                    <h2 id="audit-check">2. فحص الصفحات</h2>
                    <p>لفحص أي صفحة، يمكن فتحها في المتصفح ثم تشغيل فحوص الترحيل بهذا السطر في أدوات المطور (Console). ويُحمّل ملف الفحص تلقائيًا عند تشغيله أول مرة.</p>

<script type="text/html" id="migration-run" data-canon data-lang="js" data-preview="none">
const findings = await NDS.audit.run({ group: 'migration' });
</script>

                    <p>يعرض الفحص كل اسم قديم في الصفحة مع الحل. وفي صفحة <a class="nds-color" href="{{ 'core/audit' | relative_url }}">Audit</a> شرح لبيانات كل نتيجة.</p>
                    <p>لا يرى الفحص إلا الصفحة المفتوحة، وما فيها من عناصر وقت تشغيله. لذلك يلزم تشغيله مرة أخرى إذا أضافت الصفحة عناصر جديدة، مثل صفوف حُمّلت لاحقًا أو نافذة حوار فُتحت.</p>

                    <h2 id="own-code">3. الكود الخاص بالموقع</h2>
                    <p>لا يصل الفحص إلى كل كود الموقع، ولذلك يلزم البحث عن الأسماء القديمة في هذه الأماكن أيضًا:</p>
                    <ul>
                        <li>ملفات CSS: يقرأ الفحص الملفات التي تحمّلها الصفحة فقط، ويتجاوز أي ملف يأتي من موقع آخر.</li>
                        <li>أسماء الأحداث في كود JavaScript: لا يظهر في الصفحة أي الأحداث يستمع إليها الكود.</li>
                        <li>متغيرات الرابط في كود الخادم: لا يظهر في الصفحة أي المتغيرات يقرؤها الخادم.</li>
                        <li>أسماء الدوال في كود JavaScript: لا يظهر في الصفحة أي الدوال يستدعيها الكود.</li>
                    </ul>
                </div>
            </article>
        </div>
    </div>
</section>
