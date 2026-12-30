---
layout: page
title: تخصيص الهوية البصرية في NDS Vanilla
seo_title: تخصيص الهوية البصرية لأي موقع
last_edit: "30/12/2026 - 11:08 PM"
permalink: /ar/articles/theming/
hero_title: تخصيص الهوية البصرية في NDS Vanilla
hero_style: nds-flat
og_image: docs-assets/img/articles/theming.webp
hero_meta:
  - icon: "hgi-user"
    label: "مازن مصلح الحجيلي"
  - icon: "hgi-calendar-03"
    label: "30 ديسمبر 2026"
    datetime: "2026-12-30"
hero_description: "يقدم القالب أساسًا قويًا لبناء أي مشروع، ويمكن تخصيصه بما يتناسب مع هوية المشروع واحتياجاته."
breadcrumb:
  - ["المقالات", "/ar/articles"]
layout_class: nds-has-sideinfo
sidemenu_mode: false
---

<section id="theming-article" class="nds-content-section nds-sideinfo-section">
    <div class="nds-section-body">
        <aside class="nds-sideinfo nds-sticky nds-top" aria-label="في هذه الصفحة">
            <nav class="nds-toc" aria-label="جدول المحتويات" style="--toc-skeleton-rows: 7"
                data-toc-source="#theming-article article" data-toc-levels="h2, h3">
                <div class="nds-toc-head">
                    <span class="nds-label">في هذه الصفحة</span>
                    <h2 class="nds-toc-title nds-truncate">تخصيص الهوية البصرية</h2>
                </div>
                <div class="nds-drawer nds-lined">
                    <ul class="nds-drawer-list"></ul>
                </div>
            </nav>
        </aside>

        <div class="nds-info-content">
            <article class="nds-prose">

                <h2 id="who">هل القالب للجهات الحكومية فقط؟</h2>
                <p>صُمم القالب لتطبيق كود المنصات للجهات الحكومية السعودية، ولكن يمكن استخدامه كأساس لأي موقع آخر، لشركة أو لمشروع شخصي. فكل المواقع تحتاج إلى أزرار ونماذج وقوائم، والفرق بينها في الهوية البصرية: الألوان والخط والشعار. وهذه كلها يمكن تغييرها في القالب.</p>
                <div class="nds-alert nds-card nds-inline" data-status="warning" role="alert">
                    <span class="nds-feedback nds-alert-icon">
                        <span class="nds-feedback-icon">
                            <i class="nds-icon" aria-hidden="true"></i>
                        </span>
                    </span>
                    <div class="nds-alert-content">
                        <div class="nds-alert-text">
                            <span class="nds-alert-title">قبل النشر:</span>
                            <p class="nds-alert-description">يلزم أي موقع غير حكومي تغيير الألوان والشعارات الافتراضية، لأنها تخص الجهات الحكومية.</p>
                        </div>
                    </div>
                </div>

                <h2 id="changes">ما الذي يمكن تغييره؟</h2>
                <p>يمكن تغيير شكل الموقع كله تقريبًا دون لمس ملفات القالب. فالألوان والخطوط والزوايا والمسافات محفوظة في قيم تسمى متغيرات التصميم (Design Tokens)، ومنها يأخذ كل مكوّن شكله. لذلك يكفي تغيير القيمة مرة واحدة ليظهر أثرها في الموقع كله.</p>
                <p>وللمكونات أيضًا خيارات جاهزة وواجهة برمجية (API)، للتحكم في عملها وربطها بالمشروع. وإذا احتاج المشروع إلى ما هو أبعد من ذلك، فالكود المصدري مفتوح للتعديل.</p>
                <div class="nds-alert nds-card" data-status="info" role="alert">
                    <span class="nds-feedback nds-alert-icon nds-outline">
                        <span class="nds-feedback-icon">
                            <i class="nds-icon" aria-hidden="true"></i>
                        </span>
                    </span>
                    <div class="nds-alert-content">
                        <div class="nds-alert-text">
                            <span class="nds-alert-title">قبل تعديل ملفات القالب</span>
                            <p class="nds-alert-description">كل إصدار جديد يستبدل ملفات القالب، فتضيع معها أي تعديلات كُتبت فيها. أما التخصيص بالمتغيرات والواجهة البرمجية فيُكتب في ملفات المشروع، ويبقى بعد التحديث.</p>
                        </div>
                    </div>
                </div>

                <h2 id="levels">كيف تتغير الهوية؟</h2>
                <p>هناك طريقتان، والاختيار بينهما يعتمد على ما يحتاج إليه الموقع: لون مختلف فقط، أو هوية كاملة.</p>

                <h3 id="color">1. تغيير اللون الرئيسي</h3>
                <p>هذه أسرع طريقة. يكفي تحديد لون واحد، فيحسب القالب منه بقية الدرجات للأزرار والروابط والخلفيات، في الوضعين الفاتح والداكن. وهذه الأزرار تغيّر لون الصفحة الحالية للتجربة:</p>
                <div class="nds-flex nds-col" style="--align: flex-start; --gap: var(--spacing-xl);" id="theme-demo">
                    <div class="nds-btn-group" style="max-width: 100%;" role="group" aria-label="اللون الرئيسي">
                        <button type="button" class="nds-btn nds-primary" data-theme-value="">
                            <span class="nds-label">أخضر</span>
                        </button>
                        <button type="button" class="nds-btn nds-secondary" data-theme-value="article-blue" data-seed-primary="#1d4ed8">
                            <span class="nds-label">أزرق</span>
                        </button>
                        <button type="button" class="nds-btn nds-secondary" data-theme-value="article-orange" data-seed-primary="#b45309">
                            <span class="nds-label">برتقالي</span>
                        </button>
                        <button type="button" class="nds-btn nds-secondary" data-theme-value="article-violet" data-seed-primary="#7c3aed">
                            <span class="nds-label">بنفسجي</span>
                        </button>
                    </div>
                    <div class="nds-form-container nds-switch" data-theme-toggle>
                        <div class="nds-form-header" data-feedback-target>
                            <label for="article-dark-switch">
                                <span class="nds-label">الوضع الداكن</span>
                            </label>
                        </div>
                        <div class="nds-form-control">
                            <div class="nds-switch-toggle">
                                <input type="checkbox" id="article-dark-switch" class="nds-switch-input" role="switch">
                                <div class="nds-switch-track">
                                    <div class="nds-switch-thumb"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <h3 id="file">2. إضافة ملف CSS بهوية الموقع</h3>
                <p>عندما يكون للموقع دليل هوية، تُكتب ألوانه وخطه في ملف CSS واحد يُضاف إلى الموقع. ويمكن أن يحدد الملف نفسه شكل المكونات أيضًا، مثل الزوايا المقصوصة في الأزرار والبطاقات. وكلما ابتعدت الهوية عن الشكل الافتراضي، زاد ما يُكتب في هذا الملف.</p>
                <a href="{{ 'foundations/themes' | relative_url }}" class="nds-btn nds-secondary-outline">
                    <span class="nds-label">طريقة إعداد الهوية بالكود</span>
                </a>

                <h2 id="elm">مثال: هوية شركة عِلم</h2>
                <p>هوية شركة عِلم (Elm) بعيدة عن الشكل الافتراضي للقالب: ثلاثة ألوان رئيسية، وخط خاص، وزوايا مقصوصة. لذلك كانت مثالًا مناسبًا للطريقة الثانية، وأُعيد بناء صفحتها الرئيسية بالقالب في <a class="nds-color" href="https://elm.ndsvanilla.dev/">تجربة غير رسمية</a>:</p>
                <figure class="nds-center">
                    <a href="https://elm.ndsvanilla.dev/"><img src="{{ 'docs-assets/img/articles/theming-elm-page.webp' | relative_url }}" width="1800" height="1152" alt="الصفحة الرئيسية لشركة عِلم مبنية بالقالب، على الحاسب والجوال: ألوان بنفسجية وخط عِلم وأزرار بزوايا مقصوصة" loading="lazy"></a>
                    <figcaption>القائمة والأزرار والبطاقات في هذه الصفحة هي مكونات القالب نفسها. أما ألوان عِلم وخطها وزواياها فمكتوبة في ملف CSS منفصل.</figcaption>
                </figure>

                <h2 id="iq">كيف يساعد NDS IQ في التخصيص؟</h2>
                <p>يمكن تنفيذ كل ما سبق بمساعدة وكيل برمجة ذكي. ولهذا الغرض يقدم المشروع <a class="nds-color" href="{{ 'guides/integration-quality' | relative_url }}">NDS IQ</a>، وهو مجموعة تعليمات يتبعها الوكيل عند العمل بالقالب، حتى لا يخمّن طريقة استخدامه.</p>
                <p>يبدأ الوكيل بالهوية، فيضع شعار المشروع مكان شعار القالب، ويطبق الألوان والخط بمتغيرات التصميم قبل أن يكتب أي CSS إضافي. ثم يربط المكونات ببيانات المشروع، سواء كان جديدًا أو قائمًا، دون تعديل ملفات القالب.</p>
                <p>وبعد بناء كل صفحة، يفتحها الوكيل في المتصفح بمقاس الجوال والحاسب، ويفحص شكلها وعملها ومظهرها في الوضع الداكن. ويشمل الفحص تباين النص مع الألوان الجديدة، وفق معايير WCAG بالمستوى AA.</p>
                <a href="{{ 'guides/get-started' | relative_url }}" class="nds-btn nds-primary">
                    <span class="nds-label">البدء مع NDS IQ</span>
                </a>


            </article>
        </div>
    </div>
</section>

<script>
    // The theme menu's script sets aria-current on the picked color: that button is primary, the others secondary, as in a content switcher.
    document.querySelectorAll('#theme-demo [data-theme-value]').forEach(function (button) {
        function sync() {
            var picked = button.getAttribute('aria-current') === 'true';
            button.classList.toggle('nds-primary', picked);
            button.classList.toggle('nds-secondary', !picked);
        }
        new MutationObserver(sync).observe(button, { attributeFilter: ['aria-current'] });
        if (button.hasAttribute('aria-current')) sync();
    });
</script>
