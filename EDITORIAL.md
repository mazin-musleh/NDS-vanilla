# NDS Editorial Guide

How NDS text should read, for people and agents who write it: doc pages, `guides/`, `articles/`, the home page, `README.md`, alerts, demo copy, `CHANGELOG.md`, and `_includes/NDS-IQ.md`.

Write the way one person explains something to another. Many readers are not native speakers, so use plain words, but do not chop the text into fragments. This guide holds what a good writer cannot guess: NDS facts, terms, and choices. When a style rule makes a sentence stiff, the natural sentence wins. Facts (section 2), terms (section 4), and canonical markup never bend.

## 1. Voice

- **Start with what the reader came for.** Know who reads the page and the one thing they need.
- **Let sentences connect.** Use "because", "so", "but", and "when" to show how facts relate, and mix the lengths. Steps, tables, and API text stay short and flat.
- **Do not argue against yourself.** Say what works, and leave out a weakness that changes nothing for the reader (Strengths and Limits, below).
- **Be specific.** "A submit button that works only with a mouse", not "interaction barriers".
- **Talk to the reader as "you" in English.** Arabic is neutral (section 6). In a guide, keep "you" (the developer) and "the agent" distinct. On a doc page, use a command or name the part, and keep "you" for a sentence that needs it: "Add an icon", not "You can add an icon".
- **No "we", "our", or "us", in English or Arabic.** Name the thing that acts: "The site uses Google Analytics", not "We use Google Analytics". Both versions of a page keep the same tone.
- **Say what a thing does, not how good it is.** The reader is already on the site: no sales words, no boasts, no closing summary.
- **Read it aloud.** Rewrite any sentence you would not say to a colleague.

| Stiff | Natural |
|---|---|
| The site uses Google Analytics. It counts visits. It starts by itself. You can turn it off. | The site counts visits with Google Analytics. It starts by itself, but you can turn it off. |
| Accessibility is the provision of access for all users. | Accessibility lets every visitor use a site on their own. |

### Strengths and Limits

A page is not the place to list our weak spots. Before you write a limit, ask: what does the reader do differently because of it? If the answer is "nothing", cut it. If they must act, tell them the action.

| Against us | Write |
|---|---|
| NDS keeps no list of supported browsers. | NDS works in every modern browser. |
| It works with other agents, but results can vary. | It is designed to work with other agents too. |
| Without the plan, the agent keeps no record. | The plan is the agent's memory from one session to the next. |
| Long sessions drift. | In a long session, tell the agent to follow the IQ at any time. |
| Add a stop button, because the tool does not stop GIF images. | Add a button that stops GIF images. |

These limits stay, once, where the reader needs them:

- what a developer builds on: "Modal and Panel do not open in Safari 14"
- what to do when a step fails: "If the agent cannot download files, see Manual Install"
- legal and privacy facts: not affiliated with the DGA, what Google receives

Leaving out a weak spot never means claiming the opposite. "Your feedback helps improve it" is fine; "it is improved with feedback from screen reader users" is a claim, and needs to be true.

House style:

- American spelling: "organized", "behavior", "color".
- Headings are nouns: "Findings Report", "Browser Verification". An article heading can be a question (section 7).
- No em dashes (—) in sentences. They stay in data values (`2023 — Present`), in the CHANGELOG `- Name — sentence.` format, and in `_includes/NDS-IQ.md`.
- No emoji in headings or list items.
- A changelog line names the change: "Tabs scroll the selected tab into view", not "improved Tabs".

## 2. Facts

- **Check every claim against the source before you keep or reword it:** counts, sizes, file names, API names, and what the agent does. A rewrite that polishes a wrong fact spreads it.
- **Numbers come from a count or a measurement,** never from memory. A score is a number, not a percentage: "a PageSpeed score of 100".
- **Say what was checked, and how.** Never write that a test is planned unless it is.
- **Someone else's claim stays theirs.** Name who says it and link to it: "Omantel describes it as the first…".
- **The DGA designed the page templates; NDS built them in code.** Credit each for its own part.
- **Never promise a step the source does not take.**
- **Use the claim ladder exactly:**

| Word | Means |
|---|---|
| designed to | the intent; not yet proven |
| supported | it works, and bugs in it get fixed |
| validated | checked against a named baseline (Claude Sonnet for NDS IQ) |
| tested | a named test ran and passed |
| recommended | the default choice |

"Works with any release" is a claim; "is written to work with any release" is the intent.

## 3. One Copy of Each Fact

Every copy of a fact can drift out of sync. Keep a fact where the reader acts on it, and link to it from other places. Prose does not repeat the heading above it or the table or list beside it. A rule that lives in NDS IQ is not copied into a guide: the guide says what the developer does, NDS IQ says how the agent does it.

## 4. Terms

Use one word for one thing on every page:

| Term | Meaning |
|---|---|
| **NDS** | the National Design System and this implementation |
| **NDS Vanilla Template** | the plain HTML, CSS, and JavaScript package |
| **NDS IQ (Integration Quality)** | the versioned instruction system AI coding agents use to build with NDS |
| **AI coding agent** (or **AI agent**) | a tool that reads files, edits code, runs commands, and checks results. Not "AI assistant" |
| **template** | the NDS reference package in `.nds/` |
| **runtime** | the CSS, JavaScript, fonts, icons, and other assets a page loads |
| **canonical markup** | markup copied from the NDS source, not invented. Not "correct markup" |
| **reference implementation** | an implementation meant as the authority. Not "example implementation" |
| **project-specific context** | what the developer supplies: stack, routes, integrations, constraints |
| **workflow** | inventory → plan → build → verify |
| **verification** | checking the result in a browser against the required behavior and look |
| **validated baseline** | the model tier NDS IQ is validated against. Not "minimum model" |
| **ask** / **request** / **task** | what the developer tells the agent. "Command" only for a shell command |

### Brand Color Names

The palette is themeable. A consumer sets `--brand-primary` and the whole ramp moves, so prose that names the shipped hue is wrong on their site. Name the role:

- "deep primary", not "dark green"
- "brand primary", not "brand green" or "Saudi flag green"
- "a lighter primary tint", not "a lighter green"
- "the brand variant", not "the green variant"

This covers every surface on the primary family, in prose, tables, and demo copy. Three things stay literal, because they are names: class names (`nds-green`), token names (`--colors-green-600`), and a theme seed's documented default (`--brand-primary` ships as DGA green). Status hues (success green, error red) keep their color names.

## 5. NDS IQ and AI Agents

- NDS IQ is an **instruction system**. It never "teaches" or "trains" a model.
- **The model provides the capability. NDS IQ provides the rules and the workflow.**
- Model support: "Claude Sonnet is the validated baseline for NDS IQ. The rules are designed to produce consistent results across capable AI models."
- **The developer says what to change; NDS IQ decides how the agent does it.** An everyday ask names the outcome, the content, the data, and the limits. It does not name components, markup, or verification steps.
- Never imply the developer must know NDS internals before they ask.

## 6. Arabic and Other Languages

Arabic pages are written, not translated. When the English exists first, read it for its meaning, close it, then write what an Arabic writer would say. An article starts in Arabic (section 7). The two versions share facts and headings, not sentence shapes.

This paragraph from the Arabic Get Started guide is the owner's reference for tone:

> يشرح هذا الدليل طريقة بناء صفحات الموقع بقالب كود المنصات، بمساعدة وكيل برمجة ذكي. يبدأ العمل بلصق أمر واحد، فيكتب الوكيل خطة العمل ويعرضها على المطور، ثم يبني الصفحات ويفحص كل صفحة منها في المتصفح. ويلتزم في كل خطوة بقواعد NDS IQ، سواء كان يبني صفحة جديدة أو ينقل صفحة قائمة إلى القالب.

- **Arabic text is neutral, on every surface:** no «ك» for the reader and no commands, in prose, steps, headings, and labels. «يمكن إضافة أيقونة», not «يمكنك أن تضيف أيقونة» or «أضف أيقونة». «حفظ المسودة», not «احفظ المسودة». Offer a step with «يمكن» and a verbal noun: «إذا لم يكتب الوكيل الخطة، فيمكن استخدام هذا الأمر», not «فهذا الأمر يطلبها منه». A prompt the reader pastes to an agent keeps its commands.
- **Use a direct verb.** «يحفظ الموقع اختيارك», not «يتم حفظ اختيارك» or «يقوم الموقع بحفظ اختيارك». «تم» is fine in a short status message: «تم الحفظ».
- **Open with what the page is for,** then tell the steps in the order they happen. «يشرح هذا الدليل كيف…», then «يبدأ العمل بـ…، فيكتب الوكيل…، ثم يبني…».
- **Say who does it.** Arabic pages have no vowel marks, so a passive verb can read as an active one or as an order: «يختبر», «أعد», «بني». Write «يفحص الوكيل», «الكود مهيأ».
- **No "we" voice (ضمير المتكلم «نحن»), also when it hides in the verb.** Make the thing the subject: «لكل خطأ سيناريو اختبار», not «نكتب لكل خطأ سيناريو اختبار»; «يمر كل إصدار بالاختبار», not «نختبر كل إصدار».
- **Full sentences, not notes.** Start from the reader's situation, then what happens, then the class that does it, with the reason when it helps. A line that opens with a class name, or a run of «مكان كذا…», «يناسبه…», «يحتاج إلى…», is a note. `ar/components/card.md` is the model for a doc page.

| Note | Sentence |
|---|---|
| مكان `nds-card-actions` بعد `nds-card-content`، لا داخله. | تأتي الأزرار `nds-card-actions` بعد المحتوى `nds-card-content`، وليس بداخله. |
| مع `nds-horizontal` يظهر الرأس بجانب المحتوى. | تظهر الترويسة عادةً فوق النص، وتنتقل إلى جانبه عند إضافة `nds-horizontal`. |
| يناسب بطاقات الأرقام عدد زوجي. | عند عرض الأرقام، أربع بطاقات أفضل من ثلاث، حتى لا تبقى بطاقة وحدها في الصف الأخير. |

- **An option's name says what the user sees,** in the word a designer would use, not the English word translated: «أفقي» for Row, «سعر بعد الخصم» for Sale price, «بطاقة قابلة للضغط» for Link card. A header is «الترويسة», not «الرأس».
- **Verbs, not chains of nouns.** «عندما يجد الوكيل خللًا», not «عند اكتشاف خلل». Two nouns in a row are fine, four are not.
- **Turn a long list of nouns into questions or short sentences.** «ما رابط ملفات القالب؟ وكيف تُنقل الصفحات القائمة؟»
- **Check that the Arabic term means the same thing.** "Data rules" is «شروط البيانات»: «قواعد البيانات» means databases. "The site holds the stamp" is «للموقع تسجيل في الختم الرقمي», not «يتحقق من الختم».
- **"X, not Y" is «وليس»,** never a bare «لا» after the comma: «القيمة الصحيحة هي `2027-12-31T23:59`، وليس `2027-12-31`». «لا» stays before a verb («لا يظهر في القائمة») and in «لا … ولا».
- **Connect sentences the Arabic way:** «و», «فـ», «لذلك», «لأن», «أما … فـ». Arabic carries longer sentences than English, so do not copy the English full stops.
- **Drop the translated phrases:**

| Avoid | Write |
|---|---|
| بشكل تلقائي، بشكل سريع | تلقائيًا، بسرعة |
| من خلال استخدام | باستخدام، أو الباء: «بلوحة المفاتيح» |
| القيام بـ، عملية الـ | the verb itself |
| من قِبل | name who acts: «يدير المشروع مازن», not «يُدار من قبل» |
| حيث (as a loose link) | لأن، و، فـ |
| هذا الـ… يوفر لك إمكانية | يمكن |

- **Reread the finished page without the English beside it.** This holds on every surface: home page, guides, articles, doc pages, alerts, and demo copy. Any line an Arabic writer would not say is a translation, so write it again from the meaning. Headings, buttons, and card titles slip the most. Name what the reader gets or needs, not the English label:

| Translated | Written |
|---|---|
| مزايا مدمجة (Built-in Features) | المزايا |
| أفضل الممارسات (Best Practices) | نصائح الاستخدام |
| يتحكم بها الكود (Programmatic Control) | التحكم من JavaScript |

- **A component keeps its English name on every page:** «Custom Select», not «القائمة المخصصة». Only its own doc page gives it an Arabic name: «القائمة المنسدلة». When DGA or common use writes the English name in Arabic letters, use that: «الأكورديون», not «الأقسام القابلة للطي». When people know the component better by its English name, such as Breadcrumbs, the page title adds it in brackets after the Arabic one. Headings and text on the page stay in Arabic.
- **Check the facts again after a rewrite.** Compare each sentence with the English page: a smoother line can say something else.
- **Modern, simple فصحى.** No dialect, and no rare word where a common one works.
- **Keep a technical name in English** when developers say it in English (Swiper, CSS). Explain it in Arabic the first time: «شريط عرض (Swiper)».
- **«و» joins the next word with no space,** also before English: «HTML وCSS». Use «،» and «؛» and «؟», and «» for quotes.
- **Tanwin goes before the alef:** «تلقائيًا», not «تلقائياً».
- **Terms stay the same across pages:** كود (not شيفرة), كود المنصات, قالب كود المنصات, مكوّن, متغيرات التصميم, وكيل البرمجة الذكي, إمكانية الوصول, أداة الوصول, ملفات تعريف الارتباط, المناسبات (event themes), أدلة الاستخدام (Guides; «الأدلة» alone also means "evidence"). A CSS class is «class», plural «classes», not «صنف». An HTML tag is «الوسم»: «يستخدم الزر الوسم `<button>`», not «الزر عنصر `<button>`». Always write the tag's code beside «الوسم», because the word alone also means a Git tag or a chip. With no code beside it, write «عنصر».
- **A variant comes with its class:** «الزر الأساسي `nds-primary`», not «الزر الأساسي» alone, the first time a section names it.
- **UI strings drop short vowel marks** (fatha, damma, kasra, sukun): «عسر», not «عُسْر». Keep tanwin («رأسيًا», «ثوانٍ»), and keep shadda on verbs where it carries the form («يحسّن», «أكّد»).
- **A demo in another RTL language uses Persian (فارسی) or Urdu (اردو).** Never Hebrew.

## 7. Tone by Surface

| Surface | Tone | It says |
|---|---|---|
| Home page | short and factual, never a sales page | what NDS is, what the template gives, who it is for, how it works with AI agents |
| `README.md` | technical and practical | what the repo holds, how to run it, requirements, links to the docs |
| Get Started | step by step | what you do, what the agent does, what needs your approval, which files change, how verification and upgrades work |
| NDS IQ guide | system-level and precise | how the rules work, where they come from, how they are tested, versioned, and updated |
| Articles | plain and general, for any reader | what a topic is, why it matters, and how the template handles it |
| List pages (Templates, Examples, Articles) | one plain line under the title | what the page holds, never what the reader gains |
| Doc pages | plain technical book | what the part is, when to use it, how to use it. Mechanism and fact, no pitch, nothing the reader already knows |
| Demo and example copy | realistic content | real-looking names, dates, and data for a government service |

### Articles

A guide says how to do something with NDS. An article says why something matters, and is useful to a reader who never uses NDS.

- **Arabic leads.** Write it first. The English follows the meaning, not the words.
- **Main headings can be questions** the reader has: "What Is Accessibility?", «ما هي إمكانية الوصول؟».
- **General overview, no invented story.** Say what is true for every reader. Do not make up a person and a problem to prove the point.
- **The topic comes first, the template second.** The first half has no product in it.
- **Say what the site owner must still do,** as steps, not as gaps in the template.
- **The byline is a name and a date** (`hero_meta`), not a version tag.
- **Ask for feedback where the reader can answer.** GitHub needs an account, so give a second way.

### People and Disability

- **Name the person, not the illness:** «من لديهم عمى الألوان», not «المصابون بعمى الألوان». "People with low vision", not "sufferers".
- **«ذوو الإعاقة»**, not «ذوو الهمم».
- **A feature "can help" "some people".** Never promise a result for a condition.

## 8. Rewriting Existing Content

- Keep the technical meaning and the terms. Shorter is right when nothing the reader acts on is lost.
- **Never change canonical markup, code blocks, or prompts a reader pastes.** Agents copy them as canon. Reword only the prose around them.
- Keep heading `id`s, so existing links still work.
- A prose-only edit on a doc page bumps `last_edit` only, never `updated`.

## 9. Checklist

- [ ] Every fact, count, and name was checked against the source, and appears once.
- [ ] NDS terms and the claim ladder are used exactly.
- [ ] Read aloud, it sounds like a person wrote it.
- [ ] No line argues against us without giving the reader something to do.
- [ ] Arabic was written from the meaning, not translated line by line.
- [ ] Markup, code blocks, prompts, and heading `id`s are unchanged.
