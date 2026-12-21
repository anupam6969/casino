import PolicyLayout, { ApprovalLine } from "../components/PolicyLayout.jsx";
import signature from "../data/images/aml-officer-signature.png";

export default function AMLPolicy() {
  return (
    <PolicyLayout
      title="AML, CFT and Sanctions Policy"
      version="1.5"
      description="AML, CFT and sanctions requirements for Gameverse LLC’s operation of GoldenSweep.ai."
    >
      <p>This policy establishes the anti-money laundering (AML), countering the financing of terrorism (CFT), and sanctions requirements for Gameverse LLC’s operation of GoldenSweep.ai.</p>
      <section>
        <h2>1. Purpose and Scope</h2>
        <p>This policy applies to player eligibility and verification, purchases, sweepstakes participation, free entry, prize payouts, and the staff and service providers supporting those activities.</p>
        <p>Gameverse complies with applicable laws, regulations, and the requirements of its payment and payout providers.</p>
      </section>
      <section>
        <h2>2. Product Rules and Funds Flow</h2>
        <p>Management maintains the official rules, terms, and funds-flow record for GoldenSweep.ai. These records describe purchase, prize and redemption terms, the alternative method of entry (AMOE), and who receives, holds and pays out funds. Management updates these records when the product or payment arrangements change.</p>
      </section>
      <section>
        <h2>3. Governance and Responsibilities</h2>
        <h3>Gameverse management</h3>
        <ul>
          <li>Approve the policy, risk limits, resources, officer authority, material exceptions, and corrective actions.</li>
          <li>Provide direct access to systems, records, responsible personnel, material vendors, and decision makers and resolve overdue high-risk issues.</li>
          <li>Management designates in writing the staff authorized to approve payouts after secondary review. The Compliance Officer maintains the authorization record.</li>
        </ul>
        <p>Gameverse provides accurate and current information to payment providers, regulators, and other authorized recipients.</p>
        <h3>Compliance Officer</h3>
        <p>The current named Compliance Officer is Mark W Munger. Management may appoint a successor and records each designation in writing. The Compliance Officer is responsible for managing the compliance program as set out in this policy.</p>
        <p>The Compliance Officer oversees the AML program, risk assessment, escalation, monitoring, staff training, and follow-up on corrective actions.</p>
        <ul>
          <li>Obtain or require access to information reasonably necessary to perform the role, including platform, payment, KYC, geolocation, redemption, complaint, and audit records.</li>
          <li>Document compliance decisions, approved exceptions, corrective actions, and any advice or provider information relied on.</li>
        </ul>
        <p><strong>Compliance Officer contact.</strong> mmunger@consultbca.com.</p>
        <h3>Operations, finance, technology and vendors</h3>
        <ul>
          <li>Operations and support perform first-line review, preserve records, follow holds, document complaints, and escalate exceptions promptly.</li>
          <li>Finance reconciles purchases, settlements, refunds, chargebacks, prizes, redemptions, reserves, bank deposits, and unexplained differences.</li>
          <li>Technology and security maintain access controls, logging, monitoring, data protection, and incident response, and implement approved changes.</li>
        </ul>
      </section>
      <section>
        <h2>4. Enterprise Risk Assessment</h2>
        <p>The Compliance Officer will maintain a written risk assessment tailored to Gameverse’s actual business. It will distinguish inherent risk, control strength, and residual risk and will be reviewed at least annually and before or promptly after a material change.</p>
        <p>Material changes include a new jurisdiction, product, game type, currency, promotion, payment method, redemption method, vendor, owner, bank, processor, volume profile, legal conclusion, provider condition, incident, complaint pattern, or repeated control failure.</p>
      </section>
      <section>
        <h2>5. Customer Identification, Due Diligence, and Account Controls</h2>
        <h3>Identity checks and payout verification</h3>
        <p><strong>Registration and purchase activation.</strong> Players may register without completing full know your customer (KYC) verification. Before Gameverse enables purchasing, the player must pass Gameverse’s identity check. Gameverse collects the player’s legal name, date of birth, residential address and postal code, telephone number and email, and uses its identity verification provider to verify identity and age. When verification calls for an identity document, the document must be valid and unexpired.</p>
        <p><strong>Unresolved verification.</strong> Keep purchasing restricted if the required verification is incomplete, fails or is unavailable. Flag issues and route cases for review under sections 9 and 10. Record the verification outcome and any authorized disposition.</p>
        <p><strong>Prize payout.</strong> Before processing each prize payout, verify or revalidate that the required KYC information is on file and current, including the validity and expiration date of any ID used for verification. Complete identity verification before the player’s first prize payout, apply the screening requirements in section 6, and meet the applicable payout provider’s verification requirements.</p>
        <p>Use an identity verification method accepted by the payout provider and retain the status or reference supporting the payout decision. Obtain any required provider approval before using a method that relies on Gameverse’s verification.</p>
        <h3>Customer due diligence and enhanced due diligence</h3>
        <p>Customers will be risk rated using available identity, geography, account, payment, redemption, promotion, gameplay, sanctions, fraud, complaint, and provider information. Gameverse will use risk-based tiers and document the reasons for higher-risk decisions.</p>
        <ul>
          <li>Obtain additional identity, address, payment-ownership, occupation, source-of-funds, source-of-wealth, relationship, or activity information when relevant and lawful.</li>
          <li>Apply stronger review to unresolved identity discrepancies, linked accounts, high-risk geographies, unusually large or rapid activity, third-party funding, multiple instruments, chargeback history, sanctions indicators, or inconsistent source-of-funds information.</li>
          <li>Designated Gameverse staff with compliance approval authority may clear a payout after secondary review. Staff must escalate any transaction involving suspected fraud they cannot resolve to the Compliance Officer.</li>
          <li>Refuse, restrict, suspend, or close an account when identity cannot be verified or risk cannot be reasonably managed, while following counsel-approved notice, balance, redemption, evidence-preservation, and reporting procedures.</li>
        </ul>
        <p>Identity and risk information must be refreshed when it becomes stale or when a trigger occurs, including a redemption, account change, payment change, material increase in activity, geolocation conflict, complaint, vendor alert, sanctions-list update, account takeover indicator, or reactivation after restriction.</p>
      </section>
      <section>
        <h2>6. OFAC Sanctions and Restricted-Party Controls</h2>
        <p>Gameverse will maintain a risk-based Office of Foreign Assets Control (OFAC) compliance program appropriate to its U.S. nexus, products, customers, geography, transactions, vendors, and provider contracts.</p>
        <p>Gameverse uses EVS as its current identity verification and screening provider. Screen against OFAC’s Specially Designated Nationals and Blocked Persons List, other applicable OFAC lists, and politically exposed person (PEP) lists. Screen players before purchase activation and before the first prize payout if they have not already been screened, including those who enter only through free entry. Rescreen active players at least annually and when a material list or risk change warrants it. Record the lists checked, the date, the result, and the disposition.</p>
        <p>Flag screening issues, including potential PEP matches, and generate an alert through sections 9 and 10. Refer unresolved matches for authorized review and record the disposition. Hold a payout requiring screening until screening is complete and any issue affecting eligibility is resolved.</p>
        <p>For a potential sanctions match, hold the affected activity for authorized review. If applicable sanctions require blocking, preserve the property or interest in property and follow the blocking procedure. If the transaction is prohibited and involves no blockable interest, reject it when required. Check the OFAC rule on entities owned directly or indirectly, 50 percent or more in aggregate, by blocked persons when relevant to the parties involved. [1–3, 5]</p>
        <ul>
          <li>Do not inform a customer that an activity was reported, blocked, or held when disclosure is prohibited or could compromise an investigation. Customer communications must follow approved scripts and counsel direction.</li>
          <li>Identify the responsible party under the applicable rule and document coordination with the payment or payout provider. Where required, file initial blocking and rejection reports within 10 business days of the blocking or rejection, and report blocked property held as of June 30 by September 30. Apply the separate rules for reporting unblocking or a transfer when applicable. [1–2]</li>
        </ul>
      </section>
      <section>
        <h2>7. Geographic Eligibility and Platform Access</h2>
        <p>Management maintains the approved jurisdiction matrix, based on applicable law and counsel’s guidance. The matrix identifies permitted, restricted, and conditional locations and any product limits. Verify customer residence where required and check physical location at the checkpoints below.</p>
        <p>Record the current jurisdiction rules, the legal source and its date, and the version used for each location decision.</p>
        <p><strong>Physical location checkpoints.</strong> Golden Sweep requires a physical location check at registration, at login, before each purchase, before gameplay, and when a player requests prize redemption. A fresh check is required before payout. If the location is restricted or cannot be verified, access to Golden Sweep services is blocked. Players can retry once a fresh check confirms an eligible location.</p>
        <ul>
          <li>Investigate repeated attempts from restricted locations and location, device, or payment inconsistencies when the available information indicates a problem.</li>
          <li>Support and technical staff must enforce the fresh location check before releasing any blocked action. Record the checkpoint, check outcome, applicable rule version and disposition.</li>
        </ul>
      </section>
      <section>
        <h2>8. Payments, Funds Flow, Promotions, and Redemptions</h2>
        <h3>Payments, reconciliation, promotions and prize redemption</h3>
        <ul>
          <li>Verify consistency among the account holder, payment instrument, billing information, device, geography, and redemption destination. Prohibit unauthorized third-party instruments.</li>
        </ul>
        <p>Reconcile applicable platform, processor, and bank records at approved intervals. Include settlement accounts, reserves, fees, refunds, chargebacks, and prize payouts.</p>
        <ul>
          <li>Investigate unexplained differences, delayed settlements, settlement to unapproved accounts, excess refunds, unusual reversal patterns, shared payment instruments, and processor or bank alerts.</li>
          <li>Preserve processor authorizations, decline codes, KYC results, dispute records, chargeback evidence, settlement reports, reconciliations, and remediation.</li>
          <li>Monitor unusual concentrations of AMOE submissions, duplicate or coordinated requests, false identities, referral manipulation, bonus abuse, VIP or affiliate abuse, and inconsistent award records.</li>
          <li>Use documented holds, reason codes, approval levels, time limits, customer communications, evidence, and audit logs. No reviewer may approve their own high-risk exception.</li>
          <li>Investigate rejected, canceled, returned, redirected, or repeatedly modified redemption requests and changes to identity, address, telephone, email, payment instrument, bank account, or device shortly before redemption.</li>
        </ul>
        <p><strong>Standard payout and secondary review.</strong> A prize payout may proceed through the standard process when KYC has been revalidated without issues, all required information is current, any ID used for KYC is valid and unexpired, and the payout is within Gameverse’s approved limits. Hold the payout for secondary review if required information or ID has expired, fraud is suspected, or the payout exceeds a Gameverse limit. Designated Gameverse staff with compliance approval authority may approve the payout after completing and recording the secondary review.</p>
      </section>
      <section>
        <h2>9. Transaction and Activity Monitoring</h2>
        <p>Use platform rules, processor and vendor tools, reconciliations, complaints, manual review, and support records to identify unusual or prohibited activity. Management approves documented, risk-based monitoring thresholds. The Compliance Officer reviews the thresholds as the business and risk profile change. Staff review and resolve vendor alerts.</p>
        <h3>Illustrative red flags</h3>
        <ul>
          <li>Multiple accounts linked by identity, address, device, IP address, telephone, email, payment instrument, bank account, or redemption destination.</li>
          <li>Rapid purchase and redemption, limited genuine participation before redemption, repeated round amounts, or activity inconsistent with normal platform use.</li>
          <li>Frequent refunds, reversals, chargebacks, failed authorizations, stolen-payment allegations, or attempts to redirect redemptions.</li>
          <li>Third-party funding, mismatched identity and payment data, shared instruments across unrelated accounts, or suspected nominee activity.</li>
          <li>Geolocation conflict, VPN or proxy use, impossible travel, repeated access from excluded locations, or payment-country mismatch.</li>
          <li>Unusual AMOE volume, promotion or referral abuse, collusion, misuse of bonus or VIP programs, or manipulation of eligibility, game, or prize logic.</li>
        </ul>
        <p><strong>Daily review and immediate alerts.</strong> Review the monitoring queue daily. Configure the platform to flag detected issues and send an immediate alert to the designated compliance email group. Include a case reference and keep sensitive information in the restricted case record. Consider the circumstances of free-entry activity when reviewing potential abuse.</p>
      </section>
      <section>
        <h2>10. Investigations, Escalations, and Reporting</h2>
        <p>Investigations must protect confidentiality, preserve evidence, use authorized access, and support consistent decisions. Personnel may not promise a customer an outcome, disclose sensitive detection methods, retaliate against a reporter, or make legal conclusions outside their authority.</p>
        <h3>Alert and case handling</h3>
        <ul>
          <li>Triage severity using documented criteria and apply a temporary hold, restriction, enhanced verification, or other risk control when authorized.</li>
          <li>Investigate using permitted records, vendor information, customer contact, linked-account analysis, funds-flow review, gameplay or participation history, and prior cases.</li>
          <li>Document the facts, chronology, evidence, analysis, rule and policy references, decision, rationale, approver, customer action, provider action, legal consultation, and follow-up.</li>
          <li>Close a case only with a reasoned disposition, assigned corrective actions, responsible owners, due dates, and a retention classification.</li>
        </ul>
        <p><strong>Escalation.</strong> Designated Gameverse compliance staff conduct the initial review and document the concern, supporting records, decision and any restriction. Escalate any transaction to the Compliance Officer when fraud is suspected and staff cannot resolve it. Coordinate any required processor, legal or regulatory escalation through the approved channel.</p>
        <p>Protect suspected activity reports, case records, provider communications, and legal or regulatory contacts. Share them only through authorized channels on a need-to-know basis. Apply the confidentiality rules relevant to any report actually filed.</p>
        <p><strong>External reporting.</strong> Document how Gameverse resolves or escalates suspected activity, and notify the applicable provider when the agreement requires it. The Compliance Officer coordinates required external reporting and records the responsible party, authority, deadline, and disposition.</p>
      </section>
      <section>
        <h2>11. Recordkeeping, Data Protection, and Evidence</h2>
        <p>Gameverse maintains accurate, retrievable, access-controlled program records. Keep the following records:</p>
        <ul>
          <li>Purchases, processor authorizations, promotional awards, AMOE submissions, entries, gameplay or participation records, prizes, redemptions, refunds, chargebacks, settlements, reconciliations, and ledger changes.</li>
          <li>Alerts, cases, evidence, dispositions, provider notices, counsel escalation, government contacts, subpoenas, preservation notices, and reporting decisions.</li>
          <li>System settings, approval records, change logs, access logs, vendor performance, incidents, customer complaints, and evidence of remediation.</li>
          <li>Use role-based access, multi-factor authentication, encryption where appropriate, secure transmission, audit logging, backups, vendor controls, and documented deletion or anonymization.</li>
          <li>Do not collect or retain more personal or sensitive information than required for an approved purpose. Legal holds and preservation orders override normal deletion schedules.</li>
          <li>Provide banks, processors, auditors, regulators, or law enforcement only authorized records through approved channels and maintain an access or production log.</li>
        </ul>
        <p>Keep identity and screening outcomes, training and independent review records, and other records listed in the Gameverse Records Retention Policy. Management approves the retention schedule, including the record owner, start event, retention term, access rules, and disposal procedures.</p>
        <p><strong>Retention schedule.</strong> Keep player verification, transaction and training records for five years from the date of last activity. Follow the Gameverse Records Retention Policy for other categories, legal holds, access and disposal. Where 31 CFR § 501.601 applies, keep covered transaction records for at least ten years after the transaction and records of blocked property throughout the blocking period and for at least ten years after unblocking. [4]</p>
      </section>
      <section>
        <h2>12. Training, Vendor Oversight, and Independent Testing</h2>
        <h3>Training</h3>
        <ul>
          <li>All Gameverse staff complete basic AML training annually. Designated compliance staff receive comprehensive annual training across the AML program, including the procedures and responsibilities they administer.</li>
          <li>Cover the approved legal and provider framework, identity, sanctions, geography, payments, promotions, AMOE, redemptions, monitoring, escalation, confidentiality, recordkeeping, complaints, and consequences of bypassing controls.</li>
          <li>Provide targeted training after a material change, incident, finding, new vendor, new promotion, or repeated error and preserve attendance, materials, assessments, remediation, and completion evidence.</li>
        </ul>
        <p>The Compliance Officer oversees annual AML training. Designated Gameverse compliance staff may schedule it and maintain the materials, attendance and completion records under the Records Retention Policy.</p>
        <h3>Vendor and financial-institution oversight</h3>
        <ul>
          <li>Perform risk-based due diligence before engaging a material provider and periodically thereafter, addressing ownership, reputation, authorization, financial condition, security, controls, sanctions, data use, subcontractors, continuity, incidents, complaints, and termination assistance.</li>
          <li>Before engaging a provider, document responsibilities for data protection, record access and retention, incident notification, and continuity of service when the relationship ends.</li>
        </ul>
        <p>Management and the Compliance Officer maintain provider escalation contacts and access to records needed for oversight.</p>
        <p>Before replacing EVS, management and the Compliance Officer approve a provider with comparable identity and screening capabilities that meets this policy and applicable payment and payout provider requirements. Record the change and preserve access to prior verification and screening records.</p>
        <h3>Independent testing</h3>
        <p>A qualified reviewer independent of the controls under review will conduct an annual AML review. Gameverse may appoint a qualified internal reviewer who had no role in designing or operating the controls reviewed.</p>
        <p>The independent review assesses the design and operation of the AML program, including governance, risk assessment, identity and geographic eligibility checks, screening, payments, monitoring, escalation, training, recordkeeping, and corrective action.</p>
        <p>Document each finding, its impact, corrective action, owner, and due date. Record closure after the corrective action is verified.</p>
        <p>The first independent AML review will take place in the year following GoldenSweep.ai’s production release. Reviews will occur annually thereafter. The reviewer delivers findings to Gameverse management and the Compliance Officer. Management assigns owners and deadlines and tracks corrective actions to closure.</p>
      </section>
      <section>
        <h2>13. Management Reporting, Change Control, and Enforcement</h2>
        <p>Management reviews the compliance impact of material changes and records approval before implementation. Document emergency changes and review them promptly after implementation.</p>
        <ul>
          <li>Identify the change, owner, purpose, customers, jurisdictions, funds flow, vendors, data, affected policies, rules, and communications.</li>
          <li>Obtain legal review when a change affects legal status, the sweepstakes structure, AMOE, official rules, geography, currencies, games, prizes, payment, redemption, tax, reporting, privacy, or licensing.</li>
          <li>Update the risk assessment, control register, documents, provider instructions, monitoring, training, and customer communications before launch.</li>
          <li>Confirm that the release meets the approved compliance requirements and record any corrective actions after implementation.</li>
        </ul>
        <p>Gameverse personnel and vendors must follow this policy. A violation may result in retraining, access restriction, written corrective action, contract remedies, suspension, termination, account action, provider notice, or legal escalation as appropriate. Exceptions require a documented business reason, risk analysis, authorized approver, legal or provider review when relevant, compensating controls, duration, and follow-up. No exception may authorize illegal conduct or a false statement to a bank, processor, customer, or reviewer.</p>
      </section>
      <section>
        <h2>14. Policy Administration and Approval</h2>
        <p>This policy takes effect on the date recorded below after management adopts it and the Compliance Officer approves it. The Compliance Officer reviews it at least annually and after material changes. Management records approvals and retains superseded versions under the Records Retention Policy.</p>
        <h3>Approval and Signatures</h3>
        <ApprovalLine label="Gameverse management approval and date" />
        <ApprovalLine label="Compliance Officer signature and date" date="December 9, 2026" signature={signature} />
        <ApprovalLine label="Policy effective date" date="December 9, 2026" />
        <h3>References and Source Material</h3>
        <p>[1] <a href="https://www.ecfr.gov/current/title-31/section-501.603">31 CFR § 501.603, blocked property reporting</a></p>
        <p>[2] <a href="https://www.ecfr.gov/current/title-31/section-501.604">31 CFR § 501.604, rejected transaction reporting</a></p>
        <p>[3] <a href="https://ofac.treasury.gov/faqs/topic/1601">OFAC, blocking and rejecting transactions FAQs</a></p>
        <p>[4] <a href="https://www.ecfr.gov/current/title-31/section-501.601">31 CFR § 501.601, OFAC recordkeeping requirements</a></p>
        <p>[5] <a href="https://ofac.treasury.gov/faqs/401">OFAC, aggregate ownership and the 50 Percent Rule</a></p>
      </section>
    </PolicyLayout>
  );
}
