# STACK Meetup [Cybersecurity] - Jan 2026

| Field | Details |
| :--- | :--- |
| **Date** | 2026-06-03 |
| **Track** | Cybersecurity |
| **Duration** | 1:07:41 |
| **Sharings Covered** | 6 |
| **Source Video** | [Watch on YouTube](https://www.youtube.com/watch?v=OBzn7WJS_8w) |

## Executive Summary

This GovTech Singapore STACK Cybersecurity Meetup (Jan 2026), hosted for the first time at the Punggol Digital District, brought together public and private sector practitioners for six focused 10-minute talks. Speakers critically examined the reality versus hype of AI-enabled cyber attacks, emphasizing that fundamentals like phishing resistance via passkeys, IAM security automation, and identity governance remain paramount. The session also covered the emerging challenge of governing AI agents and non-human identities, the use of hardware-enforced data diodes for critical infrastructure segmentation, and building zero-CVE hardened container images from source to mitigate open-source supply chain risks.

## Key Themes

`AI-Enabled Cyber Attacks vs. Reality` · `Phishing Resistance & Passkeys` · `IAM Automation & Attack Path Analysis` · `Agentic AI & Machine Identity Governance` · `Critical Infrastructure Segmentation & Data Diodes` · `Secure by Design & Software Supply Chain Security`

## Overall Takeaways

- AI has not created a doomsday scenario for autonomous cyber attacks yet; real-world intrusions still rely heavily on fundamentals like vulnerability exploitation, stolen credentials, and phishing.
- Defenders should focus on high-impact, simple controls—such as enforcing phishing-resistant passkeys and automating IAM least-privilege analysis—rather than chasing hypothetical AI threats.
- The rapid adoption of AI agents requires treating them as first-class non-human identities within Identity Governance and Administration (IGA) programs with clear ownership, automated lifecycle management, and SOC integration.
- Traditional firewalls and VLANs are insufficient for protecting critical OT/infrastructure environments due to bidirectional connections and misconfigurations; hardware-enforced unidirectional data diodes provide a full protocol break.
- Securing modern applications requires addressing open-source transitive dependencies and library-level vulnerabilities at the source through hardened, zero-CVE container images with full SLSA provenance.

---

## Session Sharings & Key Pointers

### 1. A CTI Perspective: The Reality of AI-Enabled Cyber Attacks

- **Speaker:** Jervin Tan, Threat Intelligence Analyst, GovTech Singapore
- **Timestamp:** [00:02:16](https://www.youtube.com/watch?v=OBzn7WJS_8w&t=136s)

Jervin Tan critically dissects sensational headlines claiming AI is revolutionizing offensive cyber operations, including reports from Anthropic, MIT Sloan, and Google. He argues that most AI-powered attacks today are either academic, non-functional, or less efficient than conventional methods, while the real immediate harm is AI-generated noise overwhelming bug bounties and industry discussions.

#### Challenge to Solve

- Separating vendor hype and flawed research from actual offensive AI capabilities to properly inform SOC analysts and threat hunters.
- Addressing the influx of AI-generated noise and fabricated vulnerabilities (e.g., fake Linux zero-days) that waste community time and force shutdowns of bug bounty programs.
- Avoiding distraction from chasing hypothetical AI threats while real-world breaches still stem from edge device exploitation, stolen credentials, and phishing.

#### Solution

- Critically evaluate threat intelligence reports for sample sizes, disabled defenses, false positive rates, and omitted operational details.
- Double down on foundational cybersecurity frameworks and maturity models—starting with asset/identity governance before advancing to threat modeling, threat hunting, and red teaming.
- Monitor AI offensive evolution objectively, particularly autonomous vulnerability research and AI-assisted malware development, without overreacting to hype.

#### Lessons Learnt

- Even with humans in the loop, jailbroken AI orchestration frameworks rely on existing open-source tools, make frequent mistakes, and create noisy OPSEC footprints.
- The 'AI-powered' label in research is often stretched to include trivial uses like Google-style searches, inflating metrics such as the claimed 80% AI-driven ransomware figure.
- AI has not made fundamental security principles irrelevant; it is making them less forgiving.

#### Key Pointers

- A referenced university AI pentesting study had a sample size of 10, disabled defenses, and up to a 45% false positive rate.
- In the NX/Singularity supply chain attack analysis, only 33% of affected endpoints had LLM access, 26% of those bypassed guardrails, and only 0.5% successfully exfiltrated sensitive data.
- Recent Check Point research flagged real-world actors beginning to use AI to speed up actual malware development, warranting continued monitoring.

### 2. Field-Tested Trusts: APTs, UNCs and Why Simple is Still Better

- **Speaker:** Jeffery Tay, Senior Director for Innovation and Core Engineering and Sales, ONESECURE Asia Pte Ltd.
- **Timestamp:** [00:16:17](https://www.youtube.com/watch?v=OBzn7WJS_8w&t=977s)

Drawing from real-world threat hunting against APTs and UNCs, Jeffery Tay explains that adversaries move far faster than defenders can rotate indicators of compromise (IOCs), and that simple phishing remains the number one attack vector. He highlights recent VIP account takeover campaigns using AI to mimic writing styles for business email compromise and strongly advocates for mandatory passkey adoption.

#### Challenge to Solve

- Defending against adversaries who can swap malware, IPs, and domains faster than EDRs can detect them—and within seconds when automated with AI.
- Preventing VIP account takeovers via phishing, where attackers use compromised legitimate accounts and AI-mimicked writing styles to authorize fraudulent finance transfers.
- Overcoming the human vulnerability where users repeatedly fall for fake login pages despite awareness training.

#### Solution

- Deploy passkeys across the organization as a phishing-resistant replacement for traditional passwords and MFA.
- Tie authentication cryptographically to the user's device and biometrics (similar to Face ID), preventing attackers from capturing or replaying credentials via fake login portals.
- Maintain dual-approval processes (two-person integrity) for high-risk financial transactions to catch AI-crafted business email compromise.

#### Lessons Learnt

- Traditional hunting using hashes, IP addresses, and domain names is obsolete due to rapid infrastructure rotation; even TTPs are difficult to find routinely in real life.
- Defenders must fix every vulnerability, while attackers only need one person or flaw to succeed.
- At this point in time, passkeys are no longer optional for organizations serious about stopping account takeovers.

#### Key Pointers

- A referenced bot incident showed attackers hijacking a released handle for 10 seconds to launch a fake coin, resulting in $60 million in losses.
- Attackers compromised VIP accounts at 8:00 AM, used AI to learn their email writing style by 9:00 AM, and sent convincing authorization emails to finance.
- Passkeys eliminate phishing risk by binding credentials to the machine and genuine origin, while also removing the burden of remembering passwords.

### 3. Automating IAM Security

- **Speaker:** Zen Tan, Cybersecurity Engineer, GovTech Singapore
- **Timestamp:** [00:25:13](https://www.youtube.com/watch?v=OBzn7WJS_8w&t=1513s)

Zen Tan introduces an in-house GovTech tool designed to automate cloud IAM security analysis across nearly 3,000 AWS accounts daily. Rather than relying on brittle wildcard compliance checks, the tool parses raw IAM policy documents, maps effective permissions to known privilege escalation vectors, and visualizes multi-hop attack paths.

#### Challenge to Solve

- Preventing cloud breaches driven by IAM misconfigurations, which allow attackers to escalate privileges, move laterally, delete audit logs, and destroy backups.
- Overcoming 'context rot' when humans or AI agents attempt to manually review raw IAM detail documents containing thousands of lines of policies.
- Bypassing traditional compliance scans that only flag wildcard actions and miss equivalent dangerous permissions written out line by line.

#### Solution

- Built a ground-up internal tool that automates three core functions: policy analysis, attack path visualization, and continuous daily monitoring.
- Calculate effective permissions and match toxic combinations of actions against a crowdsourced knowledge base of known threats and vectors from internal cloud pentests.
- Generate visual graphs of multi-hop attack paths so system owners can see exactly how a low-privileged role can daisy-chain to full administrator control.

#### Lessons Learnt

- Harm rarely comes from a single permission; it comes from toxic combinations of permissions (e.g., Lambda execution + PassRole + AttachRolePolicy).
- Moving from basic wildcard compliance checks to effective permission analysis uncovers real attack vectors that would otherwise pass audits.
- Visualizing multi-hop attack paths encourages system owners to genuinely re-evaluate and remove unnecessary permissions.

#### Key Pointers

- A Cloud Security Alliance study cited found that 7 of 8 high-profile cloud breaches involved IAM misconfigurations or compromised credentials.
- IAM misconfiguration was ranked the second most critical cloud security threat in 2024 and 2025.
- The internal tool scans nearly 3,000 AWS accounts every day.

### 4. Rise of the Machine: Agentic AI and Machine Identities

- **Speaker:** Bastian Krebs, Identity Security Architect, SailPoint
- **Timestamp:** [00:32:36](https://www.youtube.com/watch?v=OBzn7WJS_8w&t=1956s)

Bastian Krebs explores how Identity Governance and Administration (IGA) must evolve beyond human employees to govern the exploding population of AI agents and non-human identities (service accounts, bots, machine accounts). He outlines a practical roadmap starting from establishing an identity data lake and cleaning up dirty entitlements to automating access lifecycles and integrating with SOC tools for rapid containment.

#### Challenge to Solve

- Governing AI agents and non-human identities that lack a traditional authoritative source like an HR system (e.g., Workday or SAP HR).
- Cleaning up massive amounts of dirty, unlabeled entitlement data (e.g., roles named 'AAA', 'BBB', 'test') that obscure who—or what—has access to critical resources.
- Preventing over-privileged AI agents from exposing sensitive financial or infrastructure data while operating at machine speed.

#### Solution

- Onboard all applications (cloud, AD, SSO, ERP, HR) into a unified identity data lake to gain full observability across human and non-human entitlements.
- Assign clear ownership to AI agents and engage system owners and team managers to review and clean up entitlements before escalating visibility to C-level executives.
- Implement self-service, auditable approval workflows for birthright and exception access, enforce regulatory policies, and integrate with SOC systems to automatically deactivate compromised accounts in seconds.

#### Lessons Learnt

- Treat IGA as an ongoing program, not a one-time checkbox project.
- Security teams need visibility and clean data to build a compelling business case for C-level budget.
- Deactivating compromised accounts manually via calls and tickets is too slow against automated attackers; automated SOC-to-IGA signaling is essential.

#### Key Pointers

- Core identity security comprises three domains: IAM, IGA, and PAM.
- The identity governance lifecycle for AI agents mirrors employees: establish ownership, gain visibility, clean up stale access, automate provisioning/deprovisioning, enforce policies, and integrate response.
- Referenced the recent ransomware/data compromise at KPMG as a reminder that protecting core business and financial data via access control is critical.

### 5. The Power of Segmentation: Reducing Attack Surface and Business Impact

- **Speaker:** Henry Low, Senior Engineering Manager, OPSWAT
- **Timestamp:** [00:43:46](https://www.youtube.com/watch?v=OBzn7WJS_8w&t=2626s)

Henry Low traces the evolution of network segmentation from flat networks to VLANs, firewalls, and finally hardware-enforced data diodes for critical infrastructure and OT environments. Using the analogy of submarine watertight compartments, he demonstrates how data diodes enforce strict one-way data flow with a full protocol break to eliminate back-channel attacks.

#### Challenge to Solve

- Protecting critical infrastructure and OT environments (e.g., power plants, substations, manufacturing) that can no longer remain completely air-gapped because they require remote monitoring and telemetry.
- Overcoming the inherent limitations of firewalls, which are prone to zero-day vulnerabilities, misconfigurations, and bidirectional end-to-end TCP connections that allow malware to travel back.
- Limiting blast radius and lateral movement when a network segment is breached.

#### Solution

- Deploy hardware-enforced unidirectional data diodes consisting of separate transmitter and receiver units with a full non-TCP protocol break between them.
- Use data diodes to safely extract telemetry and logs from OT sites to a centralized SOC or monitoring center while physically preventing any inbound traffic or reverse command-and-control.
- Apply defense-in-depth segmentation tailored to the criticality of the environment.

#### Lessons Learnt

- Firewalls are essential cornerstones of network security, but they are not sufficient on their own for critical infrastructure due to bidirectional connectivity (like a telephone).
- A data diode acts like a microphone connected to a speaker: data can flow strictly one way with zero physical path for a response or reverse payload.
- Centralizing telemetry via data diodes avoids the prohibitive cost of staffing an operator at every single remote OT facility.

#### Key Pointers

- Submarine analogy: watertight compartments (bulkheads) prevent a single breach from sinking the entire vessel.
- Network evolution: Flat network -> VLANs/ACLs -> Firewalled segments -> Hardware-enforced Data Diodes.
- OPSWAT's data diodes are Common Criteria EAL4+ certified and meet NATO quality assurance specifications.

### 6. Secure by Design: Building Resilient Applications from the Ground Up

- **Speaker:** Biswajit De, Co-Founder and CTO, CleanStart Security
- **Timestamp:** [00:52:53](https://www.youtube.com/watch?v=OBzn7WJS_8w&t=3173s)

Biswajit De addresses the software supply chain challenge where 95% of an application's code consists of open-source components and transitive dependencies. He explains why waiting for upstream maintainers to fix library vulnerabilities leaves organizations exposed—highlighting real-time examples in Redis and Ollama—and presents CleanStart's approach to building zero-CVE, hardened container images from source with full SLSA provenance.

#### Challenge to Solve

- Managing vulnerabilities across open-source packages and transitive dependencies when first-party code makes up only ~5% of an application.
- Dealing with unpatched library-level vulnerabilities in widely used tools (such as Go libraries inside Ollama) where fixes exist upstream but the package maintainer has not recompiled or updated the release.
- Addressing missing license and provenance metadata in standard SBOM tools, which creates legal risks (e.g., inadvertent GPL usage) and weakens supply chain traceability.

#### Solution

- Build minimal, hardened, zero-CVE container images (including dev and stripped-down prod runtime variants) by compiling every package from source in an isolated framework.
- Backport and apply library-level patches directly and recompile packages across N to N-3 versions without waiting for upstream maintainers.
- Embed full SLSA attestations, build logs, GitHub repository commit IDs, and license metadata during compilation, while continuously monitoring git diffs using AST analysis to detect malicious code injections.

#### Lessons Learnt

- Upgrading to the next major version is a common misconception for fixing vulnerabilities; patch fixes are frequently available for N-1, N-2, and N-3 versions without breaking applications.
- Instead of spending effort triaging whether a scanned CVE is exploitable or acceptable risk, fix the vulnerability at the source in the base image.
- Continuous rebuilding and patching of immutable container images is far easier to operationalize in DevOps pipelines than patching legacy VMs.

#### Key Pointers

- Modern applications are roughly 5% first-party code and 95% inherited open-source libraries and dependencies.
- Referenced compliance and standards driving minimal hardened images: CIS Benchmarks, Singapore's IM8 standards, US DoD requirements, and SLSA.
- Backend supply chain engines analyze millions of libraries by inspecting git diffs with Abstract Syntax Trees (AST) to spot suspicious function calls, callbacks, or cryptominers.

---

*Summarized with Gemini (`gemini-helium`) from the [GovTech Singapore STACK Meetups playlist](https://www.youtube.com/playlist?list=PLEpmxnWUCorme1Fke_7I5rZYUJhnkclGE).*
