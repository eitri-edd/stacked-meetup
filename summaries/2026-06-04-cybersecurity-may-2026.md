# STACK Meetup [Cybersecurity] - May 2026

| Field | Details |
| :--- | :--- |
| **Date** | 2026-06-04 |
| **Track** | Cybersecurity |
| **Duration** | 1:10:28 |
| **Sharings Covered** | 6 |
| **Source Video** | [Watch on YouTube](https://www.youtube.com/watch?v=9kzd5kj3YX4) |

## Executive Summary

The May 2026 GovTech STACK Cybersecurity Meetup brought together six industry and public-sector leaders to examine how AI and emerging technologies are reshaping cyber defense, operations, leadership, and cryptography. Presentations highlighted the acceleration of autonomous vulnerability discovery exemplified by Anthropic's Claude Mythos, the shift toward proactive exposure management and agentic SOC architectures powered by protocols like MCP, and the necessity of rigorous evaluation frameworks to trust AI agents in production. Speakers also addressed the human side of cyber leadership through the transition from red teaming to a modern CISO role, concluding with a practical roadmap for preparing against post-quantum harvest-now, decrypt-later threats using NIST-standardized algorithms.

## Key Themes

`Autonomous AI Vulnerability Discovery` · `Agentic SOC and SecOps Automation` · `AI Agent Evaluation and Trust` · `Cyber Leadership and CISO Evolution` · `Post-Quantum Cryptography Migration` · `Assumed Breach and Exposure Management`

## Overall Takeaways

- Defenders can no longer rely on patching and perimeter prevention alone as AI systems like Claude Mythos accelerate zero-day discovery; organizations must adopt an assumed-breach mindset centered on behavioral detection and rapid containment.
- Modern SOCs must shift left with continuous threat exposure management while adopting agentic architectures—such as MCP servers, automated data pipelines, and collaborative AI canvases—to overcome alert fatigue and scale analyst capacity.
- High benchmark scores do not guarantee production readiness for AI agents; teams must evaluate agents empirically across accuracy, reliability, consistency, and speed using multi-run staging simulations before trusting them in cyber operations.
- The CISO role has evolved from a technical IT compliance function into a business-aligned leadership position grappling with AI governance and shadow AI, requiring structured onboarding and strong public-sector community support.
- Post-quantum risk is an immediate operational concern due to harvest-now, decrypt-later campaigns; organizations should begin now by building a cryptographic inventory, prioritizing long-lived sensitive data, and planning hybrid migrations to NIST PQC standards.

---

## Session Sharings & Key Pointers

### 1. The Threat Landscape Shift with Claude Mythos

- **Speaker:** Sean Lim, Security Engineer, Vectra AI
- **Timestamp:** [0:02:08](https://www.youtube.com/watch?v=9kzd5kj3YX4&t=128s)

Sean Lim examined how autonomous AI systems like Anthropic's Claude Mythos preview (via Project Glasswing) are fundamentally altering the threat landscape by independently discovering unknown zero-day vulnerabilities and generating working exploits at scale. Because attacker capability is accelerating exponentially while defender patching and response capacity remain relatively flat, Sean argued that organizations must move beyond patching and signature-based prevention to an assumed-breach model anchored in behavioral detection and continuous exposure management.

#### Challenge to Solve

- Autonomous AI systems can scan major operating systems, browsers, and open-source software to uncover complex, long-hidden zero-day vulnerabilities and build exploits without human guidance.
- Defender capacity to patch, approve changes, and respond cannot scale as quickly as AI-driven vulnerability discovery, especially for legacy systems.
- Signature-based controls (IPs, domains, hashes, known CVEs) are ineffective against unknown zero-day initial access vectors.

#### Solution

- Adopt an assumed-breach defensive mindset focused on cutting down attacker dwell time rather than trying solely to keep attackers out.
- Prioritize behavioral detection across post-compromise stages—reconnaissance, lateral movement, and actions on objectives—which remain predictable regardless of initial access.
- Implement continuous threat exposure management for real-time visibility into assets, identities, and abnormal activity across the environment.

#### Lessons Learnt

- You cannot patch your way to safety; patching remains necessary, but it cannot be the sole strategy when fewer than 1% of AI-discovered vulnerabilities may be patched upon disclosure.
- Prevention still matters, yet core defensive advantage now depends on rapid detection, visibility, and containment before initial access causes business impact.

#### Key Pointers

- Claude Mythos preview and Project Glasswing demonstrated autonomous discovery of thousands of zero-days, including a 17-year-old FreeBSD RCE and a 27-year-old OpenBSD remote crash issue.
- CrowdStrike Global Threat Report 2026 cited an 89% increase in AI-augmented cyber attacks.
- Shift focus from static IOCs and signatures to attacker behavior along the cyber kill chain.

### 2. Overwhelmed to 'In Command' : How AI-Driven Defense Empowers Modern SecOps

- **Speaker:** Jason Heng, Regional Director, Rapid7
- **Timestamp:** [0:13:40](https://www.youtube.com/watch?v=9kzd5kj3YX4&t=820s)

Jason Heng framed the proliferation of AI-discovered vulnerabilities and tool sprawl as a detection capability imbalance that leaves SOC teams overwhelmed. Moving from reactive to 'in command' requires shifting left—before 'boom'—through proactive threat exposure management, threat intelligence focused on attacker motivations and targeting, and AI-driven machine-speed detection and response.

#### Challenge to Solve

- Security teams are flooded with alerts from fragmented tool stacks across hybrid, cloud, SaaS, and shadow IT environments, forcing analysts to swivel between consoles.
- Insufficient manpower and long training cycles prevent SOC teams from scaling in pace with increasingly sophisticated, AI-augmented ransomware and social engineering attacks.
- Trying to patch every discovered vulnerability within traditional 30/60/90-day cycles is unsustainable as annual vulnerability counts climb.

#### Solution

- Shift left ahead of incident occurrence ('boom') using threat exposure management to understand the attack surface and prioritize vulnerabilities actually being exploited against the organization.
- Leverage proactive threat intelligence to track threat actor behaviors, techniques, and early targeting rather than relying only on post-breach IOCs.
- Augment SecOps with AI-assisted and agentic workflows to operate at machine speed and scope attacks effectively.

#### Lessons Learnt

- Reactive speed alone is no longer a defensive advantage; organizations must pair fast detection and response with preemptive exposure management.
- You cannot protect what you cannot see—asset and attack-surface visibility remains foundational regardless of tooling sophistication.

#### Key Pointers

- Roughly 40,000 vulnerabilities were discovered in the prior year alone, representing about a 30% year-over-year increase.
- Prioritize remediation based on real-world exploitability and organizational relevance instead of raw vulnerability volume.
- Watch for OWASP warnings on LLM security risks as well as attacks targeting trust via deepfakes and phishing.

### 3. Innovations To Drive The Agentic SOC

- **Speaker:** Jeff Yeo, Leader Solution Engineering Splunk Singapore, Splunk, A Cisco company
- **Timestamp:** [0:24:29](https://www.youtube.com/watch?v=9kzd5kj3YX4&t=1469s)

Jeff Yeo outlined a future-ready Agentic SOC architecture designed to tackle alert noise and slow mean time to detect and respond. He highlighted four foundational pillars: contextual environment data, specialized SOC agents across the investigation lifecycle, open Model Context Protocol (MCP) servers for model-agnostic integration, and a multiplayer AI Canvas work surface that lets analysts investigate, validate underlying SPL queries, and collaborate in real time.

#### Challenge to Solve

- Traditional SOC KPIs rely on manual analyst workflows that cannot scale against high-volume, fast-moving threats.
- Over-filtering logs to save costs causes blind spots, while inconsistent vendor log formats and broken data pipelines leave dashboards blank.
- Point-to-point APIs require constant key rotation and lock organizations into specific LLMs, while LLMs risk hallucinating without grounded enterprise data.

#### Solution

- Deploy end-to-end SOC agents—triage, investigation, guided response, SOP reporting, and custom agent builders—acting as digital twins for analysts.
- Use automated field extraction, continuous schema standardization, guided onboarding, and self-healing data pipelines to ensure complete, reliable telemetry.
- Adopt MCP servers as a bidirectional, open backbone connecting contextual enterprise data (CMDB, AD, threat intel, CVEs, historical cases) to on-prem or cloud LLMs and small language models.
- Utilize an interactive, multiplayer AI Canvas where analysts ask natural-language questions, inspect generated SPL queries, trigger saved searches, and collaborate with peers in real time.

#### Lessons Learnt

- Grounding AI outputs in verified indexes, asset databases, and historical cases is essential to curb LLM hallucinations and build analyst trust.
- MCP reduces architectural lock-in, allowing teams—especially in on-prem or air-gapped environments—to swap underlying models (e.g., Claude to Copilot) without rearchitecting integrations.

#### Key Pointers

- New SOC KPIs measure how fast AI agents detect and respond to threats at scale.
- Self-healing pipelines prevent silent detection failures caused by upstream firewall or format changes.
- Small language models can run locally on edge devices for lightweight chatbot or assistive tasks.

### 4. Can You Trust Your AI Agents? Evaluation-Driven AI for Cyber Intelligence Operations

- **Speaker:** Simeon Tan, Co-Founder and CTO, Protos Labs
- **Timestamp:** [0:36:41](https://www.youtube.com/watch?v=9kzd5kj3YX4&t=2201s)

Simeon Tan argued that public AI benchmarks fail to predict production readiness in cyber operations because of contamination, the gap between knowledge and execution, single-run cherry-picking, and lucky reasoning trajectories. Drawing from Protos Labs' production experience, he introduced an evaluation-driven framework ('Trust Fabric') that tests AI agents hundreds of times in staging-equivalent environments across accuracy, reliability, consistency, and speed.

#### Challenge to Solve

- Enterprise AI agent pilots frequently stall—with high rates never reaching production or showing measurable P&L impact—due to unpredictable failure modes.
- Organizations remain legally and operationally accountable for agent mistakes (illustrated by the Air Canada chatbot tribunal ruling), and in a SOC the cost can be a breach rather than a refund.
- Public benchmarks suffer from training data contamination, test static knowledge instead of real execution, report best-of-N single runs, and ignore whether the reasoning path was valid.

#### Solution

- Evaluate AI agents across four core axes: accuracy (low hallucination), reliability (pass^k consistency across repeated runs), consistency (correct tool order and regulatory workflow adherence), and speed (faster than humans).
- Apply the five-step Trust Fabric process: define inputs/outputs and success criteria, run the agent hundreds of times in production-equivalent staging, capture full traces, score across the four axes against a baseline, and compare models using standardized scorecards.

#### Lessons Learnt

- Knowledge does not equal capability: frontier models may score around 70% on cyber knowledge tests yet drop to 20-46% in simulated execution environments.
- Trust AI agents only on empirical evidence from repeated runs, never on one-off demos or feel-good vendor claims.

#### Key Pointers

- Cited stats: 88% of enterprise AI agent projects never reach production (IDC 2025) and 95% of GenAI pilots deliver no measurable P&L impact.
- Legacy benchmarks like MMLU, HellaSwag, and GSM8K were retired in 2025 due to contamination.
- Referenced Alias Robotics' cybersecurity AI benchmark (~10,000 tests) and Sierra Research's tau-bench, which showed GPT-4o dropping from 61% at pass@1 to 25% at pass@8.

### 5. Transitioning from Red to Blue in the AI Era: The CISO Navigator

- **Speaker:** Terence Teo, Chief Information Security Officer, Ministry of Sustainability and the Environment
- **Timestamp:** [0:46:35](https://www.youtube.com/watch?v=9kzd5kj3YX4&t=2795s)

Terence Teo shared his personal journey transitioning from leading a red team at CSG to serving as CISO at the Ministry of Sustainability and the Environment amid a public-sector cyber leadership succession gap. He contrasted the legacy IT-compliance CISO role with today's business-aligned, AI-era CISO role and introduced the CISO Navigator, a structured resource portal built around MITRE-style tactics to help new and aspiring CISOs navigate their first 90 days and ongoing responsibilities.

#### Challenge to Solve

- A persistent cyber leadership succession gap exists, driven by high role stress, accountability without full control, and a limited pool of experienced CISOs across 16+ ministries and over 50 agencies.
- The CISO scope has rapidly expanded to include business alignment, board-level communication, shadow AI, non-human identities, and AI agent governance—often without structured training for incoming leaders.

#### Solution

- Apply a structured first-90-day plan inspired by MITRE TTPs: perform reconnaissance on internet-exposed assets, map key internal divisions and stakeholders laterally, and deliver quick wins aligned with management expectations.
- Build and share the CISO Navigator website consolidating first-90-day checklists, frameworks, blue-team incident response playbooks, a vendor directory, and wellbeing check-ins.
- Lean on the broader public-sector ecosystem, including GovTech security products and the government AI governance framework introduced the prior year.

#### Lessons Learnt

- Cyber security must be owned by the business rather than siloed as an IT problem; CISOs must speak business language and understand organizational KPIs.
- Wellbeing matters in high-stress leadership roles—having peer community support and shared resources prevents burnout.

#### Key Pointers

- Research cited indicates 46% of CISOs leave their job within 24 months.
- Non-human identities, shadow AI, and auditing AI agents are rapidly growing items on the CISO agenda.
- The CISO Navigator turns red-team tactical thinking into a reusable blue-team leadership roadmap.

### 6. Beyond the Hype: What Post-Quantum Security Actually Looks Like in Practice

- **Speaker:** Regal Star, CEO, ZENTARA Technologies
- **Timestamp:** [0:58:40](https://www.youtube.com/watch?v=9kzd5kj3YX4&t=3520s)

Regal Star warned that quantum risk is already active today through harvest-now, decrypt-later (HNDL) campaigns in which nation-state actors collect encrypted long-lived data to decrypt once quantum computing matures. Pointing to NIST's August 2024 post-quantum cryptography milestones (ML-KEM and ML-DSA), he laid out a pragmatic three-step transition roadmap: cryptographic inventory, risk-based data triage, and hybrid migration.

#### Challenge to Solve

- Nation-state actors are actively harvesting encrypted traffic and storing it cheaply to decrypt later when quantum computers can break RSA and ECC encryption in hours.
- Long-lived sensitive records—such as diplomatic cables, citizenship data, health records, classified research, and infrastructure credentials—remain valuable for decades.
- Most organizations lack visibility into where legacy cryptographic algorithms are embedded across TLS, VPNs, and APIs.

#### Solution

- Step 1 — Cryptographic inventory: map out every location where RSA and ECC algorithms are deployed, creating a cryptographic bill of materials (CBOM) using automated discovery tools where available.
- Step 2 — Triage data by risk: prioritize systems holding data that is sensitive today and will remain sensitive 10 to 20 years from now.
- Step 3 — Hybrid migration: run classical and post-quantum cryptographic (PQC) algorithms (NIST-endorsed ML-KEM and ML-DSA) in parallel to preserve compatibility while adding quantum-safe protection.

#### Lessons Learnt

- Post-quantum migration is not a switch you flip overnight; organizations do not need to finish today, but they must begin now before the window closes.
- Treat NIST's August 2024 PQC standardization milestone as a concrete trigger for action rather than future hype.

#### Key Pointers

- CISA, NSA, and other agencies have flagged harvest-now, decrypt-later (HNDL) as an active threat.
- NIST's 8-year standardization effort (started 2016, completed August 2024) produced lattice-based standards ML-KEM and ML-DSA.
- Hybrid classical-plus-PQC deployment is explicitly endorsed by NIST for transitional compatibility.

---

*Summarized with Gemini (`gemini-helium`) from the [GovTech Singapore STACK Meetups playlist](https://www.youtube.com/playlist?list=PLEpmxnWUCorme1Fke_7I5rZYUJhnkclGE).*
