# The Shift — game and clinical audit

## Review scope and confidence

This is a source-based product review and targeted clinical audit. It is not a clinical certification or a completed item-by-item validation of all content. The repository includes 11 full shifts, quick drills, NGN cases and banks, challenge items, floor calls, stories, and a pocket reference. More than 12,000 lines occur in full-shift and drill scripts alone. The generated practice inventory contains 499 items across 27 packs, separate from full-shift decision branches. See CLINICAL-ITEM-INVENTORY.csv for exact IDs and content hashes. Each remains marked as requiring individual clinical validation.

The review examined architecture, scoring, progression, clinical governance, selected high-risk explanations and their duplicates. External verification focused on oxygen-induced hypercapnia, thiamine and glucose, neonatal cord management, newborn glucose protocols, OPO referral, restraint rules, adult DKA potassium thresholds, and burn resuscitation. Search screening is not equivalent to checking every medication or answer against a source.

The practice-content sign-off registry currently contains no signed-off items. Preserve the existing awaiting-review status. Automated tests can establish that code executes or scoring matches a specified rule. They cannot establish clinical validity.

## What is working

1. **Assessment changes what you know.** Timestamped observations and reassessment support clinical reasoning. Keep stale observations visible and distinguish them from current measurements.
2. **Consequences give choices weight.** Deterioration, escalation and handoff make a shift feel connected. Preserve the chance to recognize and recover from an error.
3. **The short rounds have a clear entry point.** One Play action, five decisions and immediate explanations lower the initial learning burden. The longer shift remains available for deeper practice.
4. **SBAR asks players to organize information.** Building a report is more useful than recalling a definition. Continue connecting statements to chart evidence.
5. **Patients have identities and concerns.** Story beats, trust and family dialogue are a strong foundation for emotional engagement. Saved histories now provide continuity between attempts.
6. **The warmer setting fits the project.** Daylight, ordinary faces and modest expressions make the hospital easier to inhabit. Clinical animation should remain driven by the patient's condition.
7. **There is already a review workflow.** Versioned reviews, rationales and source references provide a workable path to a defensible educational product.

## What I would change first

| Priority | Change | Reason and acceptance criterion |
| --- | --- | --- |
| 1 | Consolidate shared clinical explanations | The same COPD misconception existed in several modules. Store shared teaching with source, version and population. Updating a rule should reveal every dependent item. |
| 1 | Align every medication's checks, give handler, hold handler and rationale | A visible hold parameter must agree with scoring at both sides of its boundary. Test threshold values and new instability separately. |
| 1 | Distinguish a scenario order from a general clinical rule | Put the relevant protocol in the chart or stem. Rationales must say when the answer depends on that order. |
| 1 | Avoid rewarding compliance with an unsafe order | Players need a supported route to hold, clarify and escalate. A provider's request cannot replace reassessment. |
| 2 | Reduce repeated navigation in full shifts | Keep current patient, latest findings and next useful action visible. Measure actions to reach an intended task and remove redundant confirmation steps. |
| 2 | Make consequences explainable | Debrief the observed cue, chosen action and outcome. Separate a missed opportunity from an inevitable complication. Avoid claiming all bad outcomes were preventable. |
| 2 | Introduce a short guided first shift | Start with two patients, add competing priorities after an early success, and introduce tools when needed. Four fully populated patient cards plus multiple tools remain demanding for a novice. |
| 2 | Build returning-patient episodes | Current histories summarize previous attempts. They do not constitute new admissions or follow-up episodes. Write explicit follow-up scenarios with changed context and distinct clinical states. |
| 2 | Give coworkers meaningful choices | Current social replies are pleasant but shallow. Add requests with understandable time costs, helpful follow-up and continuity. Avoid rewarding friendliness as if it proves clinical competence. |
| 3 | Tune progression around demonstrated learning | XP and completion counts measure activity. Add demonstrated skills and improvement over prior attempts without implying a game rank is a professional credential. |
| 3 | Measure enjoyment through playtesting | Track first-round completion, voluntary replay, abandonment, repeated navigation and whether users can explain a decision afterward. The current code provides no evidence of sustained engagement or learning outcomes. |

Dragging a pin and moving an examination lens improve tactile interaction. They do not by themselves add a meaningful decision. Keep tap and keyboard alternatives, and prioritize choices with consequences over extra gestures.

## Confirmed findings and changes

| Finding | Locations | Action and limits |
| --- | --- | --- |
| Excess oxygen taught primarily as suppressing respiratory drive | `case-medsurg2.js`, `ngn.js`, `ngn-cases.js` | Replaced the identified explanations with V/Q mismatch and the Haldane effect, while preserving prescribed oxygen targets and the need to treat hypoxemia. [1] |
| Thiamine-before-glucose presented as a universal rule | `case-medsurg2.js`, `ngn-cases.js` | Clarified that ASAM permits either order or concurrent administration. The scheduled case order still specifies thiamine first, and scoring is now explained as adherence to that order. Thiamine remains appropriate after glucose has already started. [2] |
| ICU metoprolol scoring omitted the HR hold condition | `case-icu1.js`, patient 713 | Give and hold logic now include HR below 60 as well as SBP below 100. Added boundary tests. These are this patient's order parameters, not universal prescribing thresholds. |
| Cord-clamping teaching used an older 30–60-second range | `case-ld1.js`, patient 222 | Updated the vigorous newborn action and explanation to at least 60 seconds, consistent with the 2025 AHA/AAP recommendation for infants not requiring immediate resuscitation. [3] |
| OPO referral language implied permission was needed before withdrawal discussion | `case-icu1.js`, patient 714 | Corrected core explanations to distinguish timely notification from independent goals-of-care decisions. Clarified designated requester and surrogate language. Local trigger timing and the entire branching scenario still need review against the hospital agreement and state law. [4] |
| Newborn hypoglycemia question omitted its protocol | `ngn-challenge.js`, ob-ch1 | Added the nursery protocol to the stem and aligned the recheck interval. Stanford and Iowa protocols differ for a very low glucose value, so a single universal answer was not justified. [5,6] |
| Ward history could be discarded during account merge | `cloud.js` | Preserve both devices' patients and latest outcomes. Legacy counters use maxima to avoid counting copied records twice. This can undercount separate activity on two devices until unique event IDs are introduced. |
| Patient history only displayed four entries | `ui/continuity.js` | Expose all stored patients inside the collapsed history and provide a route to revisit their shift. |

## Important unresolved findings

**Postoperative fever and atelectasis — corrected December 17.** The atelectasis flag no longer creates fever. Hypoxemia and crackles remain visible, and the provider now evaluates the respiratory deterioration without waiting for a temperature threshold. The debrief describes missed care and risk reduction without guaranteeing that pulmonary care prevents every complication. This remains a simplified simulation, not a validated physiological model. [7]

**Pain refusal — corrected December 17.** Both discussing opioid benefits and risks and respecting refusal with alternatives and reassessment now earn appropriate communication credit. Removed blanket reassurance that short-term surgical opioids rarely cause addiction. The patient response no longer treats refusal as a failed conversation. Choosing dialogue does not automatically administer alternative treatment or complete a reassessment; the player still performs the care actions.

**End-of-life outcomes.** The family scenario still uses strongly categorical outcome labels and timing-based penalties. Timely referral can be assessed without suggesting that a family's experience or the quality of a death follows deterministically from one conversation. Review every donation branch and legal claim with an appropriate specialist.

**Newborn symptoms.** The challenge item still groups jitteriness, limpness and seizures together. Severity and clinical appearance matter. Expand the scenario before treating all such symptoms as equivalent escalation triggers. [5]

**Burn fluids.** The NGN scenario explicitly orders Parkland at 4 mL/kg/%TBSA and its calculation follows that order. This is not an arithmetic error. Its general explanation should reference the ABA recommendation to begin adult burn-shock resuscitation at 2 mL/kg/%TBSA for the guideline population, then titrate. Do not silently replace an ordered formula without updating the chart, answers and calculations together. [8]

**DKA populations.** Adult consensus guidance uses a potassium threshold above 3.5 mmol/L before insulin when initial potassium is low. Pediatric DKA requires its own guideline review. Do not apply the adult threshold indiscriminately to pediatric cases. Complete an item-by-item comparison of fluids, insulin timing, potassium and cerebral injury escalation. [9]

**Restraint and seclusion.** Hospital violent/self-destructive restraint rules, nonviolent medical restraint and residential facility rules differ. Federal time limits are upper limits, not reasons to continue restraint. Verify every population, order duration, renewal, face-to-face assessment, release criterion and state-specific detail. [10]

## Coverage still needed before claiming comprehensive clinical validation

| Area | Remaining review |
| --- | --- |
| All medications | Dose, route, formulation, timing, renal/hepatic adjustment, allergies, interactions, administration technique, monitoring, refusal, hold/clarify logic |
| Med-surg and cardiac | Sepsis fluids and reassessment, oxygen targets, opioid sedation, anticoagulation, electrolyte replacement, stroke and ACS timing |
| ICU | Vasopressor titration and access, extravasation, SAT/SBT exclusions, delirium, tamponade, insulin protocols, goals of care |
| Obstetrics and newborn | FHR classification, oxytocin, rupture, severe hypertension, magnesium toxicity, hemorrhage, newborn resuscitation and glucose |
| Pediatrics | Weight-based dosing and maximum doses, age-specific vitals, fluids, respiratory distress, dehydration, safeguarding |
| Adult/adolescent psychiatry | Capacity, consent, suicide assessment, de-escalation, restraint/seclusion, involuntary holds, lithium, NMS, withdrawal |
| NGN and drills | Every correct option and distractor, ambiguity, numerical calculations, answer order, partial-credit rules, alignment with current source |
| Reference and stories | Contradictions with scored content, unsupported legal claims, clinical advice hidden in dialogue, stale sources |

## Sources

1. British Thoracic Society, oxygen guideline. https://thorax.bmj.com/content/72/Suppl_1/ii1
2. ASAM, Alcohol Withdrawal Management guideline, recommendation V.7 and supporting discussion. https://downloads.asam.org/sitefinity-production-blobs/docs/default-source/guidelines/awg-3-20-20.pdf
3. AHA/AAP, 2025 neonatal resuscitation. https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/neonatal-resuscitation
4. CMS, OPO and donor hospital responsibilities, QSO-26-05-OPO. https://www.cms.gov/files/document/qso-26-05-opo-original-release-date-2026-03-11-pdf.pdf
5. Stanford Newborn Nursery, hypoglycemia. https://med.stanford.edu/newborns/clinical-guidelines/hypoglycemia
6. University of Iowa, newborn glucose protocol. https://www.healthcare.uiowa.edu/marcom/uichildrens/neonatology-handbook/Newborn-Nursery-Screening-and-Management-of-Neonatal-Hypoglycemia-including-use-of-Dextrose-Gel.pdf
7. Mavros et al., postoperative fever and atelectasis evidence review. https://pubmed.ncbi.nlm.nih.gov/21527508/
8. ABA, burn shock resuscitation guideline. https://academic.oup.com/jbcr/article/45/3/565/7458089
9. ADA/EASD et al., 2024 adult hyperglycemic crises consensus. https://diabetesjournals.org/care/article/doi/10.2337/dci24-0032/156808/Hyperglycemic-Crises-in-Adults-With-Diabetes-A
10. Hospital patient-rights regulation, 42 CFR 482.13. https://www.govinfo.gov/content/pkg/CFR-2025-title42-vol5/xhtml/CFR-2025-title42-vol5-part482.html

## Validation recorded for this pass

The build completed. A Node-based regression test ran every one of the 11 shifts without player intervention through the shift endpoint, then checked that each debrief had a finite score and an outcome for every patient. This exercises deterioration and terminal outcomes, not every playable branch. The same test checked metoprolol hold scoring at HR 59, HR 60, SBP 99 and SBP 100.

Browser regression tests confirmed continuity storage, duplicate settlement prevention, social-reply duplication prevention, replay display, mobile overflow and reset behavior. A separate test confirmed merging histories preserves unique patients and newer outcomes without increasing counters on repeated sync.

The earlier broad UI sweep did not complete because its browser environment was unavailable. Do not interpret that interrupted run as a pass, or describe the game as error-free.

Full ICU and labor-and-delivery browser playthroughs passed both careful-care and missed-care paths without page errors. Desktop and touchscreen interaction tests passed at 1280px and 390px. These selected tests do not replace the interrupted full UI sweep.

The complete quick-drill regression suite finished with zero failures. All six selected browser suites in this pass returned exit code 0.

## December 17 follow-up

All 11 unattended shift simulations and the medication boundary tests passed again. New regressions confirm that the atelectasis flag does not create a temperature rise, respiratory deterioration remains visible, and the informed-refusal option earns positive credit. The browser continuity test passed, including save, replay, duplicate completion and reset.

The CDC shared-decision material supports discussing risks, benefits and alternatives. Its prescribing guideline primarily addresses outpatient pain care and is not used here as an inpatient postoperative dosing protocol.
https://www.cdc.gov/mmwr/volumes/71/rr/rr7103a1.htm
