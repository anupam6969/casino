import PolicyLayout, { ApprovalLine } from "../components/PolicyLayout.jsx";

export default function RecordsRetentionPolicy() {
  return (
    <PolicyLayout
      title="Records Retention Policy"
      version="1.1"
      description="Gameverse LLC’s records retention policy for GoldenSweep.ai records held by Gameverse or maintained on its behalf."
    >
      <p>This policy implements section 11 of the Gameverse AML Policy. It covers GoldenSweep.ai records held by Gameverse or maintained on its behalf.</p>
      <section>
        <h2>Five years from last activity</h2>
        <p><strong>Player verification.</strong> Keep identity verification references and outcomes, records of material changes, and screening decisions relevant to the player. Use the latest recorded account activity, verification or reverification, or related review affecting the record.</p>
        <p><strong>Transactions.</strong> Keep purchase, prize payout, refund, chargeback, settlement and related transaction records. Use the latest recorded activity on the transaction, including any subsequent adjustment, dispute or case resolution.</p>
        <p><strong>Training.</strong> Keep training dates, materials, attendance and evidence of completion and follow-up. Use the latest completion, assessment or follow-up activity documented for the training record.</p>
        <p><strong>OFAC records.</strong> Keep a full and accurate record of covered transactions for at least ten years from the transaction date. Keep records of blocked property throughout the blocking period and for at least ten years from unblocking. Apply the rule to records within its scope. [1]</p>
      </section>
      <section>
        <h2>Supplementary records</h2>
        <p><strong>Player activity and location.</strong> Keep geolocation checkpoints, outcomes and rule versions, free-entry submissions, awards, gameplay and participation records.</p>
        <p><strong>Monitoring, cases and reporting.</strong> Keep alerts, concerns, disposition and exception approvals, sanctions and PEP case records, blocked and rejected transaction records, filings, complaints, provider notices, government contacts and preservation requests.</p>
        <p><strong>Program and system records.</strong> Keep risk assessments, independent review findings, corrective actions, superseded policies, vendor oversight records, system settings, and change and access logs.</p>
        <p>Management maintains a supplementary retention schedule with the owner, system of record, start event, retention term, access rules, and disposition for each category. Disposal requires an approved schedule entry and compliance with applicable legal and contractual requirements.</p>
      </section>
      <section>
        <h2>Access, holds and disposal</h2>
        <p>Management assigns a record owner and an approved system of record for each category. Designated records staff maintain the schedule and disposal log. The Compliance Officer reviews the schedule with management annually and after a material change.</p>
        <p>Restrict access to authorized staff. At verification, record the provider, check date, reference, and outcome in an approved Gameverse record. Maintain authorized access to supporting evidence and document how to retrieve or export it before a provider or contract changes. Keep ID images only when authorized and necessary for an approved purpose.</p>
        <p>Suspend disposal for a legal hold, preservation order, or other applicable obligation. Apply the controlling term and start event where law, regulation, or contract requires them. Handle privacy and deletion requests under the approved procedure, subject to applicable retention duties and holds.</p>
        <p>After the applicable retention period ends and holds are cleared, securely delete or anonymize the records under the approved procedure. Designated records staff log the scope, date, method and authorization.</p>
      </section>
      <section>
        <h2>Approval</h2>
        <ApprovalLine label="Gameverse management approval and date" />
        <ApprovalLine label="Policy effective date" />
        <p>[1] <a href="https://www.ecfr.gov/current/title-31/section-501.601">31 CFR § 501.601, OFAC records and recordkeeping requirements</a></p>
      </section>
    </PolicyLayout>
  );
}
