---
layout: console
layout_class: nds-full-width nds-has-sideinfo
sidemenu_mode: rail
title: Console Form
hero_title: Add a Team Member
hero_description: Create an account for a new employee in three steps. The steps stay in view beside the form.
breadcrumb:
- ["Examples", "/examples"]
lang: en
direction: ltr
hide_share_page: true
hideFeedback: true
last_edit: "06/12/2026 - 09:15 PM"
---
<!-- The side menu and the side info share the page: the side info drops under the form
     when the section is too narrow for both columns. -->
<section id="console-form" class="nds-content-section nds-sideinfo-section" style="--cf-scroll-offset: 0px;">
    <div class="nds-section-body">

        <div class="nds-info-content">
            <p class="nds-note nds-block" data-status="error"><span class="nds-label">*Required information</span></p>

            <form id="cf-form" class="nds-form" data-ajax>

                <!-- STEP 1 — Account -->
                <div class="nds-flex nds-col" data-form-step="1">
                    <h2 class="nds-section-title">Account</h2>
                    <div class="nds-grid" style="--min-col: 1; --max-col: 2;">

                        <div class="nds-form-container" data-required>
                            <div class="nds-form-header">
                                <label for="cf-first-name"><span class="nds-label">First Name</span></label>
                            </div>
                            <div class="nds-form-control">
                                <input type="text" id="cf-first-name" name="firstName" class="nds-input"
                                    placeholder="As written on the ID" autocomplete="off">
                                <div class="nds-form-action">
                                    <button class="nds-btn nds-subtle nds-clear nds-icon-only" type="button" aria-label="Clear input" data-i18n-aria-label="form.clear_input" hidden>
                                        <i class="nds-icon nds-hgi-cancel-01" aria-hidden="true"></i>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div class="nds-form-container" data-required>
                            <div class="nds-form-header">
                                <label for="cf-family-name"><span class="nds-label">Family Name</span></label>
                            </div>
                            <div class="nds-form-control">
                                <input type="text" id="cf-family-name" name="familyName" class="nds-input"
                                    placeholder="As written on the ID" autocomplete="off">
                                <div class="nds-form-action">
                                    <button class="nds-btn nds-subtle nds-clear nds-icon-only" type="button" aria-label="Clear input" data-i18n-aria-label="form.clear_input" hidden>
                                        <i class="nds-icon nds-hgi-cancel-01" aria-hidden="true"></i>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div class="nds-form-container" data-required>
                            <div class="nds-form-header">
                                <label for="cf-email"><span class="nds-label">Work Email</span></label>
                            </div>
                            <div class="nds-form-control">
                                <i class="nds-icon nds-hgi-mail-01" aria-hidden="true"></i>
                                <input type="email" id="cf-email" name="email" class="nds-input"
                                    placeholder="name@agency.gov.sa" autocomplete="off">
                                <div class="nds-form-action">
                                    <button class="nds-btn nds-subtle nds-clear nds-icon-only" type="button" aria-label="Clear input" data-i18n-aria-label="form.clear_input" hidden>
                                        <i class="nds-icon nds-hgi-cancel-01" aria-hidden="true"></i>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div class="nds-form-container nds-formatted" data-format="phone" data-required data-groups="00 000 0000">
                            <div class="nds-form-header">
                                <label for="cf-mobile"><span class="nds-label">Mobile Number</span></label>
                            </div>
                            <div class="nds-form-control">
                                <div class="nds-form-action nds-prefix">
                                    <span class="nds-btn nds-secondary"><span class="nds-label">+966</span></span>
                                    <input type="hidden" name="mobile-country-code" value="+966">
                                </div>
                                <input type="tel" id="cf-mobile" name="mobile" class="nds-input"
                                    placeholder="5X XXX XXXX" autocomplete="off" inputmode="numeric">
                                <div class="nds-form-action">
                                    <button class="nds-btn nds-subtle nds-clear nds-icon-only" type="button" aria-label="Clear input" data-i18n-aria-label="form.clear_input" hidden>
                                        <i class="nds-icon nds-hgi-cancel-01" aria-hidden="true"></i>
                                    </button>
                                </div>
                            </div>
                        </div>

                    </div>

                    <div class="nds-form-actions">
                        <button type="button" class="nds-btn nds-primary" data-cf-continue>
                            <span class="nds-label">Continue</span>
                        </button>
                    </div>
                </div>

                <!-- STEP 2 — Job -->
                <div class="nds-flex nds-col" data-form-step="2" hidden>
                    <h2 class="nds-section-title">Job</h2>
                    <div class="nds-grid" style="--min-col: 1; --max-col: 2;">

                        <div class="nds-form-container" data-required>
                            <div class="nds-form-header">
                                <label for="cf-department"><span class="nds-label">Department</span></label>
                            </div>
                            <div class="nds-form-control">
                                <input type="text" id="cf-department" name="department" class="nds-input"
                                    placeholder="For example, Finance">
                            </div>
                        </div>

                        <div class="nds-form-container" data-required>
                            <div class="nds-form-header">
                                <label for="cf-job-title"><span class="nds-label">Job Title</span></label>
                            </div>
                            <div class="nds-form-control">
                                <input type="text" id="cf-job-title" name="jobTitle" class="nds-input"
                                    placeholder="For example, Accountant">
                            </div>
                        </div>

                        <div class="nds-form-container nds-date-picker" data-required>
                            <div class="nds-form-header">
                                <label for="cf-start-date"><span class="nds-label">Start Date</span></label>
                            </div>
                            <div class="nds-form-control">
                                <div class="nds-form-action">
                                    <button type="button" class="nds-btn nds-subtle nds-date-picker-toggle nds-icon-only" aria-label="Open calendar" data-i18n-aria-label="date-picker.open_calendar">
                                        <i class="nds-icon nds-hgi-calendar-03" aria-hidden="true"></i>
                                    </button>
                                </div>
                                <input type="text" id="cf-start-date" name="startDate" class="nds-input nds-date-input"
                                    placeholder="DD/MM/YYYY" autocomplete="off"
                                    data-year-before="0" data-year-after="1">
                            </div>
                        </div>

                        <div class="nds-form-container" data-required
                            data-url="{{ '/docs-assets/data/saudi-cities.json' | relative_url }}"
                            data-display-field="Name" data-fetch="once" data-min-chars="1">
                            <div class="nds-form-header">
                                <label for="cf-office"><span class="nds-label">Office City</span></label>
                            </div>
                            <div class="nds-form-control">
                                <i class="nds-icon nds-hgi-search-01" aria-hidden="true"></i>
                                <input type="text" id="cf-office" name="office" autocomplete="off"
                                    placeholder="Type to search Saudi cities">
                                <div class="nds-form-action">
                                    <button class="nds-btn nds-subtle nds-clear nds-icon-only" type="button" aria-label="Clear input" data-i18n-aria-label="form.clear_input" hidden>
                                        <i class="nds-icon nds-hgi-cancel-01" aria-hidden="true"></i>
                                    </button>
                                </div>
                            </div>
                        </div>

                    </div>

                    <div class="nds-form-actions">
                        <button type="button" class="nds-btn nds-secondary-outline"
                            data-stepper-control="previous" data-stepper-target="cf-stepper">
                            <span class="nds-label">Back</span>
                        </button>
                        <button type="button" class="nds-btn nds-primary" data-cf-continue>
                            <span class="nds-label">Continue</span>
                        </button>
                    </div>
                </div>

                <!-- STEP 3 — Review -->
                <div class="nds-flex nds-col" data-form-step="3" hidden>
                    <h2 class="nds-section-title">Review</h2>
                    <p class="nds-section-description">Check the details before you create the account. Use Back to make changes.</p>

                    <dl class="nds-definition-list nds-divided" style="--row-gap: var(--spacing-md);">
                        <div class="nds-definition-item">
                            <dt><span class="nds-label">Name</span></dt>
                            <dd data-review-compose="cf-first-name,cf-family-name">—</dd>
                        </div>
                        <div class="nds-definition-item">
                            <dt><span class="nds-label">Work Email</span></dt>
                            <dd data-review-source="cf-email">—</dd>
                        </div>
                        <div class="nds-definition-item">
                            <dt><span class="nds-label">Mobile Number</span></dt>
                            <dd data-review-source="cf-mobile" data-review-prefix="+966 ">—</dd>
                        </div>
                        <div class="nds-definition-item">
                            <dt><span class="nds-label">Job</span></dt>
                            <dd data-review-compose="cf-job-title,cf-department" data-review-separator=", ">—</dd>
                        </div>
                        <div class="nds-definition-item">
                            <dt><span class="nds-label">Start Date</span></dt>
                            <dd data-review-source="cf-start-date">—</dd>
                        </div>
                        <div class="nds-definition-item">
                            <dt><span class="nds-label">Office City</span></dt>
                            <dd data-review-source="cf-office">—</dd>
                        </div>
                    </dl>

                    <div class="nds-form-actions">
                        <button type="button" class="nds-btn nds-secondary-outline"
                            data-stepper-control="previous" data-stepper-target="cf-stepper">
                            <span class="nds-label">Back</span>
                        </button>
                        <!-- No data-stepper-control: it would stop the submit. Advance from nds:form:valid. -->
                        <button type="submit" class="nds-btn nds-primary" id="cf-submit">
                            <span class="nds-label">Create Account</span>
                        </button>
                    </div>
                </div>

                <!-- STEP 4 — Done -->
                <div class="nds-flex nds-col" data-form-step="4" hidden>
                    <div class="nds-card nds-stroke nds-center" style="--card-width: 100%;">
                        <div class="nds-card-header">
                            <div class="nds-card-featured-icon">
                                <span class="nds-featured-icon nds-circle nds-dark" data-status="success">
                                    <i class="hgi hgi-stroke hgi-checkmark-circle-02"></i>
                                </span>
                            </div>
                        </div>
                        <div class="nds-card-content">
                            <div class="nds-card-text">
                                <span class="nds-card-title">Account created</span>
                                <p class="nds-card-description">The employee gets an email with a link to set a password.</p>
                                <p class="nds-card-description">Employee number: <strong id="cf-reference">—</strong></p>
                            </div>
                        </div>
                        <div class="nds-card-actions">
                            <a href="{{ '/examples/console-demo' | relative_url }}" class="nds-btn nds-secondary-outline">
                                <span class="nds-label">Back to console</span>
                            </a>
                            <button type="button" class="nds-btn nds-primary"
                                data-stepper-control="goto" data-stepper-value="1"
                                data-stepper-target="cf-stepper">
                                <span class="nds-label">Add another</span>
                            </button>
                        </div>
                    </div>
                </div>

            </form>
        </div>

        <aside class="nds-sideinfo nds-sticky nds-sticky-md nds-top" aria-label="Progress">
            <div class="nds-stepper nds-vertical nds-radial-sm nds-radial-md nds-card nds-stroke nds-shadow"
                id="cf-stepper"
                data-current="1" data-total="4">
                <div class="nds-progress-circle">
                    <svg width="64" height="64" viewBox="0 0 24 24">
                        <circle class="nds-progress-bg" cx="12" cy="12" r="10" fill="none" stroke-width="3" />
                        <circle class="nds-progress-track" cx="12" cy="12" r="10" fill="none" stroke-width="3"
                            stroke-dasharray="62.83" stroke-dashoffset="62.83" stroke-linecap="round" />
                    </svg>
                    <div class="nds-progress-info"><span class="nds-progress-steps"></span></div>
                </div>
                <div class="nds-stepper-step">
                    <div class="nds-stepper-base">
                        <div class="nds-stepper-circle" data-step-text="1"></div>
                    </div>
                    <div class="nds-stepper-content">
                        <div class="nds-stepper-text">
                            <span class="nds-stepper-title">Account</span>
                            <span class="nds-stepper-description">Name, email and mobile</span>
                            <span class="nds-stepper-next">Next: Job</span>
                        </div>
                    </div>
                </div>
                <div class="nds-stepper-step">
                    <div class="nds-stepper-base">
                        <div class="nds-stepper-circle" data-step-text="2"></div>
                    </div>
                    <div class="nds-stepper-content">
                        <div class="nds-stepper-text">
                            <span class="nds-stepper-title">Job</span>
                            <span class="nds-stepper-description">Department, title and start date</span>
                            <span class="nds-stepper-next">Next: Review</span>
                        </div>
                    </div>
                </div>
                <div class="nds-stepper-step">
                    <div class="nds-stepper-base">
                        <div class="nds-stepper-circle" data-step-text="3"></div>
                    </div>
                    <div class="nds-stepper-content">
                        <div class="nds-stepper-text">
                            <span class="nds-stepper-title">Review</span>
                            <span class="nds-stepper-description">Check and create the account</span>
                            <span class="nds-stepper-next">Next: Done</span>
                        </div>
                    </div>
                </div>
                <div class="nds-stepper-step">
                    <div class="nds-stepper-base">
                        <div class="nds-stepper-circle" data-step-text="4"></div>
                    </div>
                    <div class="nds-stepper-content">
                        <div class="nds-stepper-text">
                            <span class="nds-stepper-title">Done</span>
                            <span class="nds-stepper-description">Employee number issued</span>
                        </div>
                    </div>
                </div>
            </div>
        </aside>

    </div>
</section>

<script>
  function initPage() {
    // Once on every signed-in page, from the shared layout, with your server's idle timeout.
    NDS.SessionTimeout.init({ timeout: 900, warn: 120 });

    const section = document.getElementById('console-form');
    const panels = section.querySelectorAll('[data-form-step]');

    // The side info stacks under 900px (beside an open side menu too): steps in a row there, not the tall list.
    // Phones and tablets keep the ring from nds-radial-sm / nds-radial-md.
    const stepper = document.getElementById('cf-stepper');
    NDS.onElementResize(section, entry => {
        const stacked = entry.contentRect.width < 900;
        return () => stepper.classList.toggle('nds-vertical', !stacked);
    });
    const requiredNotice = section.querySelector('.nds-note');

    function showPanel(step, last) {
        panels.forEach(p => { p.hidden = parseInt(p.dataset.formStep) !== step; });
        requiredNotice.hidden = step === last;
        NDS.scrollBelowNav(section, { offsetVar: '--cf-scroll-offset' });
        const panel = section.querySelector('[data-form-step]:not([hidden])');
        let target = panel.querySelector('input:not([type="hidden"]):not([disabled])');
        if (!target) {
            target = panel.querySelector('.nds-section-title, .nds-card-title');
            target.setAttribute('tabindex', '-1');
        }
        target.focus({ preventScroll: true });
    }

    const valueOf = id => (document.getElementById(id)?.value || '').trim();

    function populateReview() {
        section.querySelectorAll('[data-review-source]').forEach(dd => {
            const v = valueOf(dd.dataset.reviewSource);
            dd.textContent = v ? (dd.dataset.reviewPrefix || '') + v : '—';
        });
        section.querySelectorAll('[data-review-compose]').forEach(dd => {
            const parts = dd.dataset.reviewCompose.split(',').map(valueOf).filter(Boolean);
            dd.textContent = parts.length ? parts.join(dd.dataset.reviewSeparator || ' ') : '—';
        });
    }

    document.addEventListener('nds:stepper:change', e => {
        if (e.target.id !== 'cf-stepper') return;
        const step = e.detail.currentStep;
        const last = e.detail.totalSteps;
        const panelStep = Math.min(step, last);
        showPanel(panelStep, last);
        if (panelStep === last - 1) populateReview();
        if (panelStep === last) {
            document.getElementById('cf-reference').textContent = 'EMP-' + Math.floor(10000 + Math.random() * 90000);
            // One more next() marks every step completed.
            if (step === last) queueMicrotask(() => NDS.Stepper.next('cf-stepper'));
        }
    });

    // Continue checks the step on screen first: validate() skips the hidden panels.
    section.querySelectorAll('[data-cf-continue]').forEach(btn => {
        btn.addEventListener('click', () => {
            if (NDS.Form.validate(btn).valid) NDS.Stepper.next('cf-stepper');
        });
    });

    // Advance from the request's outcome, never the click.
    document.getElementById('cf-form').addEventListener('nds:form:valid', () => {
        const btn = document.getElementById('cf-submit');
        NDS.state.add(btn, 'loading');
        // Replace with your own request.
        new Promise(resolve => setTimeout(resolve, 1200))
            .then(() => NDS.Stepper.next('cf-stepper'))
            .catch(() => NDS.Alert.create({
                status: 'error', title: 'Could not create the account',
                description: 'Check your connection and try again.',
                display: 'toast', position: 'top', duration: 0
            }))
            .finally(() => NDS.state.remove(btn, 'loading'));
    });
  }
  // Runs on a classic load AND when this markup is injected after load (SPA, Turbo, htmx)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initPage); else initPage();
</script>
