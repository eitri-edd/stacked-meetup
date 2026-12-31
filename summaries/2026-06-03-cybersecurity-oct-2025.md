# STACK Meetup [Cybersecurity] - Oct 2025

| Field | Details |
| :--- | :--- |
| **Date** | 2026-06-03 |
| **Track** | Cybersecurity |
| **Duration** | 1:06:39 |
| **Sharings Covered** | 6 |
| **Source Video** | [Watch on YouTube](https://www.youtube.com/watch?v=jCqI1rNXBgg) |

## Executive Summary

The October 2025 GovTech Singapore STACK Cybersecurity Meetup brought together six practitioners from incident response, AI security, government defense, endpoint protection, exposure management, and enterprise security leadership. Sessions spanned foundational defense failures exploited in ransomware attacks, AI-powered bot fraud in e-commerce, agentic AI used by advanced persistent threats, reverse-anomaly attack surface reduction, unified cyber exposure management, and leadership skills for securing enterprise ERP systems. A unifying message across the evening was that while attackers increasingly leverage AI and living-off-the-land techniques to accelerate and obfuscate intrusions, defenders still win by pairing AI-driven visibility and automation with rigorous security fundamentals, continuous validation, and skilled human leadership.

## Key Themes

`Ransomware and Security Fundamentals` · `AI-Powered Cyber Threats and APTs` · `Bot Detection and Behavioral Analytics` · `Proactive Attack Surface Reduction` · `Unified Cyber Exposure Management` · `Enterprise Security Leadership and ERP`

## Overall Takeaways

- Basic cyber hygiene—enabling BitLocker with TPM, hardening default configurations, enforcing passwordless MFA, tightening firewall rules, and actively monitoring alerts—remains the most effective defense against modern ransomware.
- Attackers are actively weaponizing AI and agentic coding tools for reconnaissance, deepfakes, dynamic malware decisions, and slowing down bots to mimic human behavior, requiring defenders to adopt behavioral ML and AI-assisted defense.
- Siloed security tools hide cross-domain attack paths across identity, cloud, and vulnerabilities; unified exposure management provides the contextual prioritization needed to focus limited remediation resources.
- Defenders must move beyond compliance checklists through threat modeling, continuous security testing, and proactive attack surface reduction such as disabling unused living-off-the-land binaries.
- Technology alone cannot secure an organization: closing the cybersecurity gap demands human-machine symbiosis, ongoing IT administrator training, and leaders who pair technical depth with communication and problem-solving skills.

---

## Session Sharings & Key Pointers

### 1. Locked out by the Basics

- **Speaker:** Shayne Lim, Incident Response, Rajah & Tann
- **Timestamp:** [0:01:58](https://www.youtube.com/watch?v=jCqI1rNXBgg&t=118s)

Shayne Lim presented a real-world ransomware case study illustrating how attackers compromise organizations through basic misconfigurations rather than sophisticated zero-days. He walked through double and triple extortion tactics, forensic obstacles such as anti-forensic log deletion and slow network speeds, and practical hardening steps to prevent similar breaches.

#### Challenge to Solve

- Organizations leave default server configurations, exposed SMB/RDP ports on public-facing SFTP servers, and unencrypted drives vulnerable to brute-force attacks and lateral movement.
- Threat actors perform anti-forensic actions such as log deletion and disabling local accounts, while slow client network speeds (100 Mbps) complicate full forensic acquisition.
- IT administrators often lack vendor training and leave EDR/XDR/SIEM platforms in a set-and-forget state, missing active intrusion alerts.

#### Solution

- Enable BitLocker encryption using TPM (Trusted Platform Module) so servers restart without manual PIN entry while preventing attackers from using BitLocker to lock out systems.
- Perform configuration hardening against Microsoft baselines or CIS benchmarks, disabling default administrator accounts and configuring account lockouts.
- Enforce passwordless/biometric authentication and restrict firewall rules strictly to required protocols (e.g., SFTP only) instead of all-to-all public access.
- Conduct physical disk acquisition during incident response rather than logical acquisition to uncover deleted files and anti-forensic evidence.

#### Lessons Learnt

- Even in non-payment ransomware negotiations, insisting on proof of exfiltrated data can expose bluffs; in this case, the threat actor could not provide a sample for the 0.25 BTC (SGD 37k) demand.
- Threat actors commonly install remote desktop tools like AnyDesk in the background as low-level persistence to re-enter networks without repeating initial exploitation.
- Management must budget for administrator training—especially during asset migrations (e.g., Cisco to Sophos)—to avoid unqualified staff managing critical infrastructure.

#### Key Pointers

- Double extortion (encrypt + leak) and triple extortion (extorting victim's clients, e.g., Quanta/Apple) dominate the modern ransomware landscape.
- Over 8,000 SMB brute-force attempts preceded a single successful 3:00 a.m. login and lateral movement across 13 servers via RDP.
- Physical disk acquisition is essential to detect anti-forensic log deletion; logical acquisition only captures visible files.

### 2. Fraudulent Bot Purchases

- **Speaker:** Stewart Boutcher, Global CTO, Veracity AI
- **Timestamp:** [0:12:37](https://www.youtube.com/watch?v=jCqI1rNXBgg&t=757s)

Stewart Boutcher examined how AI agents and search summaries are shifting e-commerce traffic from humans to machines, making malicious bot detection harder. Using a UK telco case study targeting SIM and eSIM purchases, he demonstrated how behavioral machine learning identified disguised bots and reduced fraudulent conversions by 25% in two weeks.

#### Challenge to Solve

- AI-generated search summaries and agentic shopping assistants are cutting direct human search clicks by roughly 50%, blurring the line between legitimate AI agents and malicious scraping or purchasing bots.
- Malicious bots engage in pricing/content scraping, inventory hoarding, account takeover, and fraudulent eSIM purchases used for phishing and cyber scams.
- Modern AI-enabled bots deliberately slow down their journeys and spoof desktop environments to evade simple speed-based bot defenses.

#### Solution

- Deploy behavioral machine learning that inspects difficult-to-fake interaction signals such as mouse movement trajectories, touch-point frequency, and device/OS indicators.
- Train environment-specific ML models on top of generic detection layers to flag suspicious sessions early and trigger downstream cyber defenses before conversion.

#### Lessons Learnt

- Bots do not always behave faster than humans: in the telco study, bots visited twice as many pages and spent twice as long on a journey to mimic human pacing, yet performed fewer interactive actions and five times fewer mouse movements.
- Device and browser profiles diverge sharply in practice: bots frequently spoofed Windows/Android with Chrome (often from mobile farms), while legitimate human buyers skewed toward iOS with Safari.
- Targeted, applied behavioral intelligence reduces operational burden on in-house fraud teams and protects brand reputation.

#### Key Pointers

- In the UK telco study of 6,096 user sessions (499 conversions), 93 conversions (20.71%) were bots—double the typical ~10% e-commerce baseline.
- Fine-tuned behavioral detection lowered bot conversions from over 20% to below 15% (a 25% reduction) within two weeks.
- E-commerce ranks among the top three most attacked sectors globally alongside government and education.

### 3. Advanced Persistent Threats in the Age of AI

- **Speaker:** Edmund Tan, Senior Cybersecurity Engineer, GovTech CSG
- **Timestamp:** [0:22:41](https://www.youtube.com/watch?v=jCqI1rNXBgg&t=1361s)

Edmund Tan surveyed how nation-state APTs and threat actors are weaponizing AI across the entire attack lifecycle—from reconnaissance and deepfake social engineering to autonomous extortion campaigns. He urged defenders to move beyond compliance baselines by combining threat modeling, continuous security testing, and centralized monitoring enhanced with AI.

#### Challenge to Solve

- Nation-state APT activity has surged by over 150%, with more than 50% of zero-day exploits targeting security and network appliances alongside increased targeting of cloud identity and credential stores.
- AI accelerates vulnerability discovery, phishing, and account takeover while lowering the barrier to entry for less-skilled attackers.
- Agentic AI tools enable adaptive malware and autonomous campaigns that dynamically choose targets and evade static security defenses.

#### Solution

- Apply threat modeling to move beyond generic compliance checklists and design targeted mitigations grounded in each system's specific context and risk exposure.
- Continuously validate security controls through security testing that simulates real-world attacks and surfaces hidden misconfigurations early.
- Maintain centralized threat monitoring, detection, and response (single pane of glass) to aggregate diverse telemetry and accelerate incident containment.
- Adopt AI in cyber defense to leapfrog protection, detection, and response capabilities against AI-accelerated adversaries.

#### Lessons Learnt

- APT groups already use mainstream LLMs operationally: APT42 (Gemini for recon/phishing), CyberAv3ngers (OpenAI for ICS research), Storm-0817 (OpenAI for Android malware), and fake IT workers using real-time deepfakes.
- Never assume deployed controls work as intended; validating mitigations upstream prevents silent control failures.
- Compliance provides essential baseline hygiene but lacks the contextual awareness needed to defend against targeted threats.

#### Key Pointers

- Singularity supply-chain attack (malicious NX package via GitHub Actions) compromised over 2,000 GitHub accounts and used embedded prompts to abuse local AI CLI tools for recursive credential harvesting.
- An attacker weaponized Anthropic's Claude Code on Kali Linux with a custom Markdown playbook to autonomously run nearly every phase of a VIP extortion campaign against healthcare, government, and religious organizations.
- At least one notable APT activity was reported every week during September.

### 4. Security in the AI Era

- **Speaker:** Niko Akatyev, Principal Cybersecurity Architect, Bitdefender
- **Timestamp:** [0:32:51](https://www.youtube.com/watch?v=jCqI1rNXBgg&t=1971s)

Niko Akatyev discussed how attackers exploit legitimate operating system tools in living-off-the-land (LotL) attacks and use AI to prioritize ransomware targets and create deepfakes. He introduced Bitdefender's reverse-anomaly approach to proactive hardening and attack surface reduction, closing with the principle of human-machine symbiosis.

#### Challenge to Solve

- Living-off-the-land attacks abuse legitimate built-in tools like PowerShell, Event Viewer, BitsAdmin, and MSBuild, remaining stealthy and evading traditional signature-based detection.
- Conventional user behavior analytics (UEBA) relies on baselining anomalies and still generates heavy noise and false positives.
- Static, company-wide or department-wide device policies fail because individual users rely on distinct sets of tools.

#### Solution

- Use machine learning for reverse anomaly detection: profile each endpoint and user to identify built-in tools they do not normally use, then dynamically disable those tools.
- Continuously adapt tool policies via ML so that if a user legitimately needs a previously disabled tool (e.g., PowerShell), it can be re-enabled dynamically.

#### Lessons Learnt

- Disabling rarely used built-in binaries drastically shrinks attacker maneuverability without disrupting everyday workflows.
- Technology only protects what it has visibility into; holistic security still requires strong processes across HR, finance, and business operations.
- AI will not replace security professionals—it enhances and scales human expertise.

#### Key Pointers

- Survey of 1,200+ IT professionals (including Singapore) showed 56% believe they are targeted by AI malware.
- In a Southeast Asian phishing case, attackers tricked users into running MSBuild with no parameters pointing to a remote working directory to drop malware.
- Disabling Event Viewer alone can reduce attack surface by up to 96%, and disabling a single tool used by one employee can eliminate 99% of related attack paths.

### 5. From Data Silos to Unified Insight - AI-powered Cyber Exposure Management

- **Speaker:** Wee Kiat Tan, Security Engineer, Tenable
- **Timestamp:** [0:41:18](https://www.youtube.com/watch?v=jCqI1rNXBgg&t=2478s)

Wee Kiat Tan addressed why siloed security tools across vulnerabilities, web apps, identity, cloud, and OT leave organizations blind to cross-domain attack paths. He advocated for AI-powered unified cyber exposure management to correlate risk relationships, measure security hygiene, and prioritize remediation under finite budget constraints.

#### Challenge to Solve

- Security teams operate fragmented tools across domains (vulnerability management, identity, cloud, OT) with uneven maturity levels, making standardized defense hard to achieve.
- Finite budgets and team capacity cannot elevate every siloed domain to peak maturity simultaneously.
- Lack of cross-domain context creates noisy alerts for both proactive and reactive SOC teams, hiding how attackers chain weaknesses across domains.

#### Solution

- Adopt a unified, AI-powered cyber exposure management platform to aggregate telemetry across domains and visualize cross-domain attack paths.
- Combine unpatched vulnerability data, asset identity, risk relationships, and business context to produce contextualized prioritization and guided mitigation.
- Run cross-domain security hygiene queries (e.g., verifying whether hosts with EDR agents are also being scanned by vulnerability management tools).

#### Lessons Learnt

- Major historical breaches—NotPetya (2017), SolarWinds (2021), Colonial Pipeline (2021), and MOVEit (2023)—all exploited insufficient cross-domain context rather than isolated single-domain flaws.
- Focusing on exposure analytics and attack paths cuts through raw alert noise so limited engineering resources fix what materially reduces breach risk.

#### Key Pointers

- SolarWinds exemplified a cross-domain compromise spanning vulnerability management, identity, and cloud environments.
- Unified exposure management enables comprehensive cross-domain risk scoring, attack path analysis, and continuous security hygiene checks.

### 6. Enterprise Security

- **Speaker:** Paolo Miranda, Advisor and Past President, ISC2 Singapore Chapter
- **Timestamp:** [0:51:28](https://www.youtube.com/watch?v=jCqI1rNXBgg&t=3088s)

Paolo Miranda spoke on enterprise security leadership, combining global workforce insights with practical guidance for securing enterprise ERP systems like SAP and navigating compliance frameworks such as IM8. He emphasized that technical certifications and tools must be paired with strong communication, curiosity, and risk-driven governance.

#### Challenge to Solve

- A global cybersecurity workforce gap of nearly 5 million roles—most acute in APAC—creates pressure to find professionals who fit both technical and leadership needs.
- Enterprise ERP platforms like SAP suffer from recurring vulnerabilities including outdated software (missing patches), overly broad authorizations, and inadequate security training.
- Practitioners often view IT security policy frameworks (such as IM8) as burdensome checklists rather than risk-management enablers.

#### Solution

- Develop non-technical leadership competencies—problem solving, teamwork, curiosity, communication, and managing upwards—alongside technical certifications (ISC2, ISACA, EC-Council, CSA).
- Secure SAP/ERP environments by enforcing granular role-based authorizations (users and info objects), disciplined patch management, secure coding, data-privacy dependency checks before deletion, and SAP EarlyWatch Alert monitoring.
- Frame IM8 and enterprise controls strictly around the risks they mitigate, ensuring every implemented control maps to a clear risk rationale.

#### Lessons Learnt

- Certifications help hiring managers filter candidates, but career advancement and organizational impact depend heavily on non-technical communication and strategic skills.
- Because SAP modules are tightly integrated, deleting personal data for privacy compliance requires checking cross-module dependencies first.
- Security professionals must balance defending the organization with engaging the broader community to connect, educate, inspire, and secure.

#### Key Pointers

- ISC2's workforce study highlighted a ~5 million global cybersecurity talent gap, with APAC representing the largest regional deficit.
- SAP's top three recurring security issues are outdated/unpatched software, authorization misconfigurations, and inadequate security training.
- SAP EarlyWatch Alert serves as a built-in security monitoring dashboard for SAP landscapes.

---

*Summarized with Gemini (`gemini-helium`) from the [GovTech Singapore STACK Meetups playlist](https://www.youtube.com/playlist?list=PLEpmxnWUCorme1Fke_7I5rZYUJhnkclGE).*
