# STACK Meetup [Cybersecurity] - Mar 2026

| Field | Details |
| :--- | :--- |
| **Date** | 2026-06-04 |
| **Track** | Cybersecurity |
| **Duration** | 1:16:39 |
| **Sharings Covered** | 6 |
| **Source Video** | [Watch on YouTube](https://www.youtube.com/watch?v=PHxz1aHlEII) |

## Executive Summary

The March 2026 GovTech STACK Cybersecurity Meetup brought together six practitioners from the public and private sectors to examine modern identity security, risk assessment governance, practical threat modeling, workforce resilience, talent development, and AI-accelerated incident response. Across the sessions, speakers emphasized that security tools alone are insufficient without strong visibility into non-human privileges, alignment with business context, and continuous hands-on readiness. The meetup highlighted how emerging AI capabilities—ranging from shadow agentic AI and deepfake-enabled fraud to rogue LLMs—are compressing attacker timelines and forcing defenders to rethink both technical controls and human processes. Participants left with actionable frameworks, including GovTech's LAVA threat-modeling lifecycle, the test-train-retest resilience model, and practical blue-team AI workflows for the golden hour of incident response.

## Key Themes

`Privilege-Centric Identity Security` · `Business Context in Risk Assessments` · `Practical Threat Modelling` · `Cyber Resilience & Workforce Readiness` · `Cybersecurity Talent & Certification Reform` · `AI-Accelerated Incident Response`

## Overall Takeaways

- Identity and privilege have become the primary security perimeter, requiring holistic visibility across human, machine, and agentic AI accounts rather than siloed PAM deployments.
- Effective risk assessments and threat modeling must anchor on business processes, operational context, and continuous validation rather than static compliance checklists.
- Tools alone do not equate to cyber resilience; organizations need continuous, hands-on simulations (test, train, retest) and cohesive cross-team playbooks to respond effectively during the golden hour.
- The cybersecurity talent pipeline must shift from narrow, product-specific application toward higher-order evaluation, analysis, and cross-disciplinary human-process skills.
- AI is compressing attack timelines via uncensored rogue LLMs and social engineering, making human-in-the-loop AI workflows essential for accelerating triage, timeline reconstruction, containment, and reporting.

---

## Session Sharings & Key Pointers

### 1. The Challenges of Modern Identity Security: Navigating the Shift to Privilege-Centric Identity Security

- **Speaker:** Raf Zainal, Account Executive, BeyondTrust
- **Timestamp:** [0:02:41](https://www.youtube.com/watch?v=PHxz1aHlEII&t=161s)

Raf Zainal outlined why organizations must shift from traditional password-vaulting PAM to a holistic, privilege-centric identity security strategy. With machine and non-human identities outnumbering human users dramatically and shadow agentic AI proliferating on endpoints, defenders need end-to-end visibility into unforeseen paths to privilege and continuous access evaluation.

#### Challenge to Solve

- Rapid proliferation of non-human and machine identities (45:1 to 144:1 ratio against humans) is expanding the identity attack surface.
- Siloed point solutions for passwords, secrets, API keys, certificates, and remote access create blind spots and shadow paths to privilege.
- Shadow agentic AI adoption by employees on endpoints introduces data leakage, IP infringement, and compliance risks.
- Over-provisioning without governance, checkbox PAM deployments, and massive RBAC entitlement combinations (up to 40,000) leave excessive standing privileges.

#### Solution

- Adopt Identity Security Posture Management (ISPM) for cross-platform visibility into true privileges and shadow paths across human, machine, and agentic accounts.
- Implement defense-in-depth combining modern PAM, consolidated secure remote access (replacing legacy VPNs), and privilege elevation and delegation management (PEDM).
- Enforce just-in-time (JIT) privilege elevation to eliminate standing privileges and continuously evaluate access against behavioral baselines.
- Integrate IAM posture signals directly into SIEM/SOC frameworks to detect insider threats and anomalous privilege escalation early.

#### Lessons Learnt

- Treating PAM purely as a compliance checkbox or credential-rotation exercise fails without thorough discovery of where privileges actually reside.
- Least privilege is a continuous journey rather than a one-time deployment; properly rolling out PAM typically takes around a year.
- Identity alone does not fix security risk—attackers seek power and data through privilege, making privilege the critical control point.

#### Key Pointers

- 90% of breaches are identity-related, and non-human to human identity ratios range from 45:1 (reported by Gartner) up to 144:1 in other industry data.
- Avoid letting unmanaged BYOD endpoints tunnel into corporate networks via traditional VPNs.
- When privileges are secure, identities are secure.

### 2. At the Core: Navigating Broken Processes & Business Stakeholders in Risk Assessments

- **Speaker:** Tyler Tang, Director, CISO Office, softScheck
- **Timestamp:** [0:15:01](https://www.youtube.com/watch?v=PHxz1aHlEII&t=901s)

Tyler Tang argued that traditional security risk assessments focus too heavily on technical assets while overlooking business and operational context. Using real-world deepfake fraud cases and OWASP LLM risks, he urged security practitioners to challenge weak business workflows, engage stakeholders early, and apply a risk mindset aligned with frameworks like CSA's Cyber Trust Mark.

#### Challenge to Solve

- Existing risk assessment guidelines emphasize technical asset inventories and network diagrams but miss underlying business process weaknesses.
- Business workflows such as single-person payment approvals via video calls create severe exposure to deepfake and social engineering attacks.
- Rapid adoption of generative AI and LLMs introduces risks like sensitive information disclosure, improper output handling, and excessive agency.
- Security professionals often passively implement what business units request rather than challenging insecure operational designs.

#### Solution

- Incorporate business and operational context directly into risk scenarios to identify crown jewels and flawed approval processes (such as missing dual-key authorization).
- Map AI and web application initiatives against OWASP Top 10 for LLMs and Web Applications, specifically addressing insecure design.
- Leverage CSA's updated Cyber Trust Mark self-assessment criteria to embed a structured risk mindset beyond basic technical compliance.
- Apply five core AI risk questions covering necessity, sensitive data exposure, security-by-design, operational resilience, and internal stakeholder engagement.

#### Lessons Learnt

- Technology controls cannot compensate for broken business processes; security professionals must secure workflows, not just systems.
- Insecure design has remained a persistent threat across web applications and now manifests acutely in agentic AI permissions.
- Cybersecurity is an outcome, not just a profession—acting with purpose requires partnering with business stakeholders to enforce least privilege and dual control.

#### Key Pointers

- The 2024 Arup deepfake video call incident resulted in a USD 25 million loss due to missing dual-key authorization and reliance on unauthorized video approvals.
- Singapore Police Force reported an average loss of SGD 1.35 million across at least 10 recent deepfake WhatsApp call cases targeting mature organizations.
- CSA's Cyber Trust Mark (updated post-2022) explicitly introduces business-context risk considerations for organizations.

### 3. Introduction to Practical Threat Modelling Practice

- **Speaker:** Desmond Cher, Assistant Director, Cybersecurity Engineering, GovTech
- **Timestamp:** [0:25:51](https://www.youtube.com/watch?v=PHxz1aHlEII&t=1551s)

Desmond Cher introduced GovTech's practical, threat-driven approach to threat modeling as a way to overcome slow, checklist-heavy waterfall risk assessments. He presented the LAVA lifecycle, Adam Shostack's four-question framework, and a prioritized subset of MITRE ATT&CK threats to help teams assess evolving risks rapidly and continuously.

#### Challenge to Solve

- Traditional risk assessments are overly control-centric, relying on static checklists rather than evaluating actual threat susceptibility.
- Lengthy waterfall-style assessment processes cannot keep pace with agile development and rapid iteration cycles.
- Organizations struggle to respond quickly when stakeholders ask whether systems are exposed to newly emerging threats like ransomware.
- Full frameworks such as MITRE ATT&CK are too large and complex for teams to apply from scratch during initial threat modeling.

#### Solution

- Use the cyclic LAVA assessment framework: Learn (system and data flows), Assess (threat modeling and risks), Validate (pentesting and configuration checks), and Appraise (stakeholder risk decisions).
- Structure practical sessions around Adam Shostack's four questions: what are we building, what can go wrong, what can we do about it, and did we do a good job.
- Prioritize modeling with the six most common ICT threats from MITRE ATT&CK before expanding to specialized catalogs such as MITRE ATLAS for AI systems.
- Build a continuous threat-modeling ecosystem fed by attack surface management, threat intel, threat hunting, and VAPT reports to align architects, blue teams, and red teams.

#### Lessons Learnt

- Threat modeling must be validated through real testing (e.g., penetration testing or configuration checks) rather than remaining a paper exercise.
- Establishing clear trust boundaries, data flows, and crown jewels is essential before enumerating threats.
- Standardized methodology alone is insufficient—scaling requires hands-on competency workshops, engaging learning formats, and tooling.

#### Key Pointers

- LAVA framework stages: Learn, Assess, Validate, Appraise.
- GovTech CSG is developing a threat-modeling learning game with a targeted first public release in October.
- Use MITRE ATT&CK for known ICT threats and MITRE ATLAS when modeling AI-specific operating environments.

### 4. Building a Resilient Cybersecurity Workforce

- **Speaker:** Glen Wee, Sales Manager APAC
- **Timestamp:** [0:41:29](https://www.youtube.com/watch?v=PHxz1aHlEII&t=2489s)

Glen Wee focused on the human element of cyber resilience, noting that security tools cannot prevent every phishing, QR code, or deepfake attack. He advocated a continuous test-train-retest model using cyber ranges, CTFs, and incident response simulations to close the skills gap, meet regulatory expectations, and dramatically speed up response times.

#### Challenge to Solve

- Over 60% of organizations lack confidence in their readiness to respond when an actual cyberattack occurs despite deploying firewalls, SIEMs, and antivirus tools.
- Human vulnerabilities—driven by emotion, urgency, and curiosity around phishing, QR codes, and AI deepfakes—remain the easiest entry point for attackers.
- Many cybersecurity professionals possess theoretical knowledge but have never experienced a real-world attack, creating a dangerous knowing-doing gap.
- Boards and senior executives often delegate cybersecurity solely to IT, overlooking regulatory accountability and reputational impact.

#### Solution

- Adopt a continuous resilience cycle: Test (expose detection delays and miscommunications), Train (targeted hands-on upskilling), and Retest (validate fixes and skills).
- Utilize safe, realistic training environments such as cyber ranges, CTF competitions, and incident response simulations.
- Focus training on specific operational gaps including incident response, digital forensics, and threat hunting rather than generic awareness.
- Document governance, testing evidence, and training outcomes to satisfy regulators under frameworks such as the Cybersecurity Act and MAS guidelines.

#### Lessons Learnt

- Tools are never 100% effective; resilience equals people plus practice.
- Written incident response policies have little value until teams actively exercise and test them under realistic conditions.
- Cyber resilience is a continuous readiness program that involves executive leadership alongside technical defenders, not a one-time IT project.

#### Key Pointers

- Over 60% of organizations lack readiness confidence during an active incident.
- Regularly trained teams achieve 40% to 70% faster response times, make fewer errors, and lower overall breach cost impact.
- Regulators do not expect perfection, but they do expect clear governance, accountability, and evidence of testing, training, and retesting.

### 5. Growing the Pool of Cybersecurity Professionals

- **Speaker:** Tan Kiang Khiang (KK Tan), Founder and CEO, Counter Shell Pte Ltd
- **Timestamp:** [0:54:11](https://www.youtube.com/watch?v=PHxz1aHlEII&t=3251s)

KK Tan examined how the cybersecurity talent market and certification ecosystem are evolving in the age of AI. He argued that hiring expectations for newcomers have shifted upward on Bloom's taxonomy—from narrow, tool-specific application to higher-order analysis, evaluation, and decision-making across both technical and human processes.

#### Challenge to Solve

- Employers rely heavily on narrow certification filters, pushing candidates toward a handful of popular vendor- or tool-specific credentials.
- With abundant online resources, newcomers struggle to filter signal from noise when assessing CVEs, reports, and potential threats.
- Entry-level expectations have shifted: employers now expect new hires to make judgment calls and validate findings rather than merely execute baseline technical tasks.
- Non-security professionals—such as project managers, sysadmins, and procurement leads—increasingly have to handle cybersecurity responsibilities without formal support.

#### Solution

- Transition training and certifications upward on Bloom's taxonomy from basic application toward analysis, evaluation, and value-judgment skills.
- Expand problem-based learning so trainees build transferable competencies alongside practical hands-on skills.
- Develop hybridized talent capable of operating across diverse technology stacks and securing human processes as well as OS-level systems.
- Encourage employers to diversify their certification requirements and support adjacent professionals who interface with cybersecurity workflows.

#### Lessons Learnt

- Practical hands-on keyboard skills remain essential, especially for effectively driving AI tools rather than relying on them blindly.
- Teaching how to fish is no longer enough—training must also explain why it matters, where to look, how to customize tools, and how to evaluate outcomes.
- Information overload creates a curation challenge; the ability to assess relevance and validity is now a core practitioner skill.

#### Key Pointers

- Bloom's taxonomy progression frames the shift from memorization/MCQ exams to practical application and now to analysis and evaluation.
- AI outcomes tend to be polarized, with strong wins driven by experienced practitioners who know how to guide the tools properly.
- Connect with the speaker on LinkedIn under KK Tan rather than his full legal name.

### 6. The AI Cyber Arms Race: Why Response Speed Matters More Than Ever

- **Speaker:** Victor Tan, Managing Director Singapore, Blackpanda
- **Timestamp:** [1:06:50](https://www.youtube.com/watch?v=PHxz1aHlEII&t=4010s)

Victor Tan provided a candid look behind the scenes of how incident responders combat AI-enabled attackers using AI-augmented blue-team workflows. Explaining that AI compresses the time from attacker intent to business impact, he emphasized the golden hour of response, human-in-the-loop decision-making, and organizational readiness.

#### Challenge to Solve

- AI is compressing the gap between attacker intent and business impact while lowering the skill barrier for cybercrime.
- Uncensored rogue LLMs (such as GhostGPT and WormGPT) allow threat actors to easily generate attack scripts and launch localized, targeted phishing campaigns.
- High-volume, noisy alerts slow down initial triage and obscure critical signals during active breaches.
- Post-incident reporting traditionally consumes excessive responder time, often requiring 50- to 100-page documentation while attacks are still unfolding.

#### Solution

- Deploy AI internally to accelerate triage by parsing noisy alerts and correlating evidence to surface high-priority signals.
- Use AI to stitch together network, email, host, and identity artifacts into a rapid 'first working intrusion story' timeline to scope the blast radius.
- Pair AI-powered EDR with AI-assisted investigation pivots and query generation to reduce repetitive parsing work during containment.
- Automate drafting of executive summaries, ongoing client updates, and formatted incident timelines while preserving human oversight.

#### Lessons Learnt

- AI accelerates efficiency and effectiveness, but it can never replace the final authority and judgment of a human investigator.
- Technology and preventive tools are necessary but insufficient; during a crisis, team cohesion and rehearsed playbooks prevent infighting and finger-pointing.
- Every organization faces a non-zero chance of an imminent breach, making pre-established readiness critical for surviving the first hour.

#### Key Pointers

- Blackpanda handled twice as many social engineering and phishing incidents in 2025 compared to the prior year.
- CSA 2024 figures cited phishing attacks reaching an all-time high (up 49% to 6,100 cases).
- Organizations that detect, decide, and act fastest during the golden hour contain the most and lose the least; Singapore is also preparing AI governance and testing via Project Moonshot.

---

*Summarized with Gemini (`gemini-helium`) from the [GovTech Singapore STACK Meetups playlist](https://www.youtube.com/playlist?list=PLEpmxnWUCorme1Fke_7I5rZYUJhnkclGE).*
