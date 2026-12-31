# STACK Meetup [Cybersecurity] - Sept 2025

| Field | Details |
| :--- | :--- |
| **Date** | 2026-06-03 |
| **Track** | Cybersecurity |
| **Duration** | 1:13:51 |
| **Sharings Covered** | 6 |
| **Source Video** | [Watch on YouTube](https://www.youtube.com/watch?v=3zzY6eFBSa0) |

## Executive Summary

This refreshed, rapid-fire edition of GovTech Singapore's STACK Cybersecurity Meetup (September 2025) featured six bite-sized practitioner talks spanning security operations, offensive security, emerging quantum threats, cloud security, identity resilience, and GenAI data protection. Speakers from GovTech, YesWeHack, AQ Forge, Fortinet, Semperis, and Proofpoint shared actionable frameworks and real-world metrics to help public and private sector defenders prioritize resources amid escalating complexity. Key highlights included a structured log prioritization guide, insights from 13 runs of Singapore's Government Bug Bounty Programme, the urgency of preparing crypto inventories for post-quantum resilience, closing cloud security gaps via CNAPP, defending Active Directory against ransomware, and securing GenAI adoption beyond simple blocking.

## Key Themes

`Security Operations & Log Prioritisation` · `Crowdsourced Security & Bug Bounty Programmes` · `Post-Quantum Cryptography & Resilience` · `Cloud-Native Security (CNAPP)` · `Active Directory & Identity Resilience` · `GenAI Data Security & Governance`

## Overall Takeaways

- Cybersecurity teams must move from 'collect or check everything' to risk-driven prioritization—whether filtering SIEM logs, ranking cloud vulnerabilities by active attack paths, or focusing on identity infrastructure recovery.
- Point-in-time assessments like annual VAPT are insufficient on their own; continuous compliance monitoring, crowdsourced bug bounties, and regular AD disaster recovery drills provide essential real-world assurance.
- Emerging threats require proactive inventory and governance today, including mapping cryptographic assets for Q-Day transition (PQC vs. QKD) and gaining visibility into shadow GenAI data flows rather than relying on blanket bans.
- Human factors and organizational culture remain central to security outcomes, from aligning app and security teams to shifting left in CI/CD, educating agencies to participate in bug bounties, and training employees on acceptable GenAI usage.

---

## Session Sharings & Key Pointers

### 1. Making Logs Count: A Practical Guide to Logs Prioritisation

- **Speaker:** Dr. Teo Sui Guan, Lead Cybersecurity Policy Developer, GovTech
- **Timestamp:** [00:05:26](https://www.youtube.com/watch?v=3zzY6eFBSa0&t=326s)

Introduces a practical, repeatable three-step guide developed with industry partners, GovTech colleagues, and ministry CISOs to help SOCs and MSSPs prioritize security logs. By balancing storage/SIEM costs against signal-to-noise ratios, the framework enables teams to focus on threat hunting, detection, and investigation without getting overwhelmed by irrelevant data.

#### Challenge to Solve

- Collecting all logs across endpoints, databases, applications, and networks drives unsustainable storage and SIEM licensing costs.
- Over-collection degrades signal-to-noise ratio, burying meaningful security events and burning analyst investigation time.
- Security teams lack a repeatable, defensible way to explain why specific logs are collected versus simply logging 'just in case'.

#### Solution

- Step 1: Define seven architecture layers (e.g., IAM, application, database, middleware) and catalog the log sources generated at each layer.
- Step 2: Map threat scenarios and relevant techniques (e.g., via MITRE) directly to the specific log sources and log fields required for detection, investigation, and hunting.
- Step 3: Apply prioritization factors—system exposure/criticality, regulatory/compliance mandates, coverage gaps, and signal quality—in a continuous review cycle.

#### Lessons Learnt

- Log prioritization is not just a cost-saving exercise; even with unlimited budget, noise makes spotting real threats harder.
- There is no one-size-fits-all logging strategy—prioritization must align with organizational business priorities, resource constraints, and operational capacity.
- Logging should be treated as a repeatable lifecycle revisited regularly as the environment and threat landscape evolve.

#### Key Pointers

- Framework covers 7 architecture layers and a 4-step threat-to-log-field mapping process.
- Uses MITRE or similar threat frameworks to justify log collection.
- Guide developed collaboratively with industry SOC practitioners, ministry CISOs, and GovTech teams; feedback welcome via email (us_csg.gov.sg as heard in transcript).

### 2. Hack For Good: Government Bug Bounty Programme

- **Speaker:** Yvonne Choy, Senior Cybersecurity Specialist, GovTech & Isabella Chee, APAC Marketing Manager, YesWeHack
- **Timestamp:** [00:15:32](https://www.youtube.com/watch?v=3zzY6eFBSa0&t=932s)

Details how GovTech's Government Bug Bounty Programme (GBBP) complements annual VAPT by engaging ethical hackers to uncover vulnerabilities in public-facing systems before malicious actors do. YesWeHack shares the four operational principles and community-building practices behind running successful bug bounty programs at scale.

#### Challenge to Solve

- Annual VAPT offers only point-in-time assurance, typically relying on 1–2 testers following a checklist, which can miss real-world flaws.
- Agency hesitancy to join bug bounty programs due to fears of data exposure, extra remediation workload, and being 'hacked'.
- Ensuring fair, consistent triage and timely payouts across a large, diverse international researcher community.

#### Solution

- Address agency concerns by promoting staging environments over production, running pre-testing hygiene checks, extending remediation timelines, and offering more frequent runs.
- Anchor program operations on four pillars: clear communication of scope/rules upfront, a standardized rewards grid (up to USD 7,500), 24/7 chronological triage and efficient operations, and continuous feedback loops.
- Cultivate the researcher ecosystem via events, university partnerships, the Dojo online training platform (unlocking private program invites), and gamified swag such as commemorative coins.

#### Lessons Learnt

- Even systems that passed traditional pentests revealed significant flaws under bug bounty testing—starting with 26 vulnerabilities across 5 systems in 2018.
- The main hurdle to scaling a government bug bounty program is stakeholder mindset rather than technology, requiring executive outreach via CISO/CIO forums.
- Pre-testing hygiene checks help agencies catch obvious issues early while building internal security capabilities.

#### Key Pointers

- Across 13 GBBP runs: 59 agencies, 95 systems tested, 2,000+ researchers, and 446 vulnerabilities uncovered at a lower cost per vulnerability than traditional pentesting.
- Recent researcher mix averaged ~230 researchers per run (25% local, 75% international; top 3 countries: India, France, Singapore).
- YesWeHack global footprint: 150 staff, 700+ organizations across 40 countries (100 in APAC), averaging payout within ~2 weeks of sprint end.

### 3. The Quantum Countdown: Our Race to a Quantum-Resilience Future

- **Speaker:** Michael Lew, Co-Founder, AQ Forge (and AiSP Quantum Security SIG Lead)
- **Timestamp:** [00:28:26](https://www.youtube.com/watch?v=3zzY6eFBSa0&t=1706s)

Breaks down quantum computing concepts in accessible terms for security practitioners, explaining how qubits and superposition threaten current public-key cryptography like RSA and ECC. Emphasizes that preparing for 'Q-Day' is already underway due to regulatory timelines and urges organizations to begin inventorying their cryptographic assets.

#### Challenge to Solve

- Classical public-key cryptography (such as RSA and ECC) will become breakable once stable, commercially scaled quantum computers arrive.
- Security teams are already stretched defending against today's risks (phishing, weak passwords, misconfigurations) while needing to plan for future quantum threats.
- Scanning cryptographic inventories and migrating encrypted systems takes years, creating a tight countdown before regulatory deadlines hit.

#### Solution

- Begin scanning and cataloging the organization's cryptographic inventory now to identify vulnerable algorithms and data at risk.
- Evaluate two primary quantum-resilient approaches: Post-Quantum Cryptography (PQC) built on existing infrastructure, or Quantum Key Distribution (QKD) leveraging quantum mechanics.

#### Lessons Learnt

- The timeline for 'Q-Day' is increasingly driven by regulators and boardrooms (US/Europe mandating readiness within 5–10 years), not just quantum lab milestones.
- While QKD offers a mechanics-based security approach, it requires specialized quantum hardware, making it higher cost and less tested than PQC.
- Quantum attacks represent an added layer on top of existing cybersecurity risks rather than a replacement for fundamental hygiene.

#### Key Pointers

- Qubits use superposition to process multiple states simultaneously, fundamentally differing from classical linear trial-and-error decryption.
- Key terms: Q-Day, Post-Quantum Cryptography (PQC), Quantum Key Distribution (QKD).
- Actionable mandate: Start crypto inventory discovery immediately because migration requires significant lead time.

### 4. The 7 Deadly Gaps of Cloud Security and How to Close Them

- **Speaker:** Leong Sheu Hau, APAC Sales Lead, Fortinet
- **Timestamp:** [00:39:07](https://www.youtube.com/watch?v=3zzY6eFBSa0&t=2347s)

Explains how a Cloud-Native Application Protection Platform (CNAPP) approach helps lean government teams close critical cloud security gaps. Demonstrates four core use cases—contextual attack path prioritization, continuous compliance, behavioral threat detection, and shift-left CI/CD scanning—using Fortinet's Lacework platform.

#### Challenge to Solve

- Alert fatigue and limited staff bandwidth in government SOCs trying to decide which cloud alerts to investigate first.
- Lack of continuous visibility into cloud resources, misconfigured security groups, active runtime vulnerabilities, and over-privileged IAM roles.
- Cultural and operational disconnect between application teams innovating in the cloud and security teams enforcing compliance (e.g., IM8).

#### Solution

- Consolidate risk and threat telemetry into a unified CNAPP data lake to generate visual attack path analysis (e.g., open security group -> EC2/container with loaded CVE -> over-privileged IAM role -> S3/RDS blast radius).
- Enable continuous compliance checks against out-of-the-box or bespoke frameworks (such as IM8 or FSI standards) instead of relying on point-in-time checks.
- Combine agent/agentless behavioral baselining ('polygraphing') with MITRE-aligned CTI and AI-assisted remediation recommendations, plus shift-left scanning for hardcoded keys and code/dependency flaws in CI/CD.

#### Lessons Learnt

- You cannot address what you cannot see—continuous resource visibility and blast-radius context are prerequisites for fast remediation.
- Knowing whether a vulnerable package is actually loaded into memory helps lean teams prioritize critical CVEs effectively.
- Shifting left is as much a cultural challenge as a technical one, requiring app and security teams to speak the same language on a shared platform.

#### Key Pointers

- Gartner term: CNAPP (Cloud-Native Application Protection Platform); Fortinet acquired Lacework in 2024.
- Highlights checking for IM8 compliance, OWASP Top 10 weaknesses, and unused IAM privileges.
- Fortinet launched a new Singapore Point of Presence (PoP) and offers free cloud environment assessments for government agencies.

### 5. Defending Government Identity Systems from Real-World Cyber Threats

- **Speaker:** Benjamin Lim, Regional Director, Semperis
- **Timestamp:** [00:47:58](https://www.youtube.com/watch?v=3zzY6eFBSa0&t=2878s)

Highlights why Active Directory (AD) is a primary blind spot and target in modern ransomware attacks against government agencies. Shares Semperis's mission, threat statistics, and practical steps for achieving rapid, complete AD recovery and resilience.

#### Challenge to Solve

- Active Directory is 25 years old (launched in 2000 for ease of use, not secure by design) and lacks original subject matter experts still managing it.
- Attackers bypass EDR and deactivate server logs during breaches, leaving organizations blind to AD-level tampering and identity compromise.
- When AD is shut down or taken over, organizations lose access to applications, productivity, public services, and reputation.

#### Solution

- Deploy dedicated AD protection and recovery solutions that capture AD-specific activity missed by standard logs and EDR.
- Establish a tested incident response plan, AD-focused disaster recovery (DR) plan, and regular simulation/tabletop drills measuring exact recovery time and completeness.
- Leverage specialist breach response, modernization, and remediation services alongside automated AD recovery tooling.

#### Lessons Learnt

- Do not assume legacy backup tools can cleanly restore AD; organizations must test whether they can recover 100% of AD and how long it takes (10, 24, 36, or 54 hours).
- Ransomware actors heavily target identity infrastructure to gain total control or maximize ransom leverage.
- Both Gartner and the Five Eyes (September 2024 white paper) explicitly urge organizations to invest in identity/AD-specific resilience and recovery.

#### Key Pointers

- 90% of organizations globally use Active Directory; Semperis protects 200M+ AD user accounts.
- Semperis 2025 Ransomware Report (APAC government): 77% targeted by ransomware, 61% succeeded, and 93% of attacks involved AD infrastructure.
- Upcoming public AD tabletop drill event in Singapore (October 21, 2–4 PM at Pan Pacific Hotel), replicating their Black Hat Vegas scenario.

### 6. Data Security Consideration for GenAI Adoption

- **Speaker:** Jennifer Cheng, Director of Cybersecurity Strategy (APJ), Proofpoint
- **Timestamp:** [00:58:10](https://www.youtube.com/watch?v=3zzY6eFBSa0&t=3490s)

Explores the rapidly expanding GenAI ecosystem and the resulting data security risks for enterprises and government agencies. Drawing on Andreessen Horowitz research and Proofpoint's global CISO survey, she outlines why blanket blocking fails and provides five practical pillars for enabling safe GenAI adoption.

#### Challenge to Solve

- Explosive proliferation of GenAI tools (2,000+ GenAI tools, 12,000+ broader AI tools) with complex model ownership, API aggregators, and differing cross-border copyright/training laws.
- Risk of sensitive data leakage and unauthorized data use across employee prompts, enterprise LLM training, and emerging AI agents.
- Traditional DLP controls built for compliance struggle to enforce acceptable GenAI usage policies dynamically across cloud and endpoints.

#### Solution

- Gain visibility into unauthorized GenAI usage and actual data flows (not just blocking shadow IT URLs, e.g., via Secure Web Gateway indexing).
- Prevent sensitive data exposure in enterprise GenAI apps and internal LLM development/training pipelines.
- Enforce dynamic acceptable-use policies across cloud and endpoints, monitor insider threats (careless, malicious, compromised users, and AI agents), and train employees on safe GenAI usage.

#### Lessons Learnt

- Simply blocking GenAI apps is a losing battle—much like past attempts to block social media or cloud SaaS.
- Data doesn't move by itself; understanding data loss requires understanding the risk context of the humans (and now AI agents) interacting with tools.
- Singapore organizations reported higher-than-global-average material data loss over the past 12 months, suggesting a potential false sense of confidence in existing controls.

#### Key Pointers

- 55% of VC investment in 2024 went into AI companies/tools; Andreessen Horowitz tracks top 50 web & mobile GenAI apps (only ~5 top leaders use proprietary models, 7 open-source/API, 3 aggregators).
- Proofpoint Voice of the CISO (1,600 CISOs globally): 59% globally block all GenAI use, 68% are deploying AI to defend, 67% are putting employee guidelines in place.
- Singapore CISOs: 41% view GenAI as a strategic enabler; ~50% cite customer data loss as a major concern.

---

*Summarized with Gemini (`gemini-helium`) from the [GovTech Singapore STACK Meetups playlist](https://www.youtube.com/playlist?list=PLEpmxnWUCorme1Fke_7I5rZYUJhnkclGE).*
