# STACK Meetup [Engineering]: The Rebuilding of Singpass’ Infrastructure Platform

| Field | Details |
| :--- | :--- |
| **Date** | 2026-07-07 |
| **Track** | Engineering |
| **Duration** | 1:53:12 |
| **Sharings Covered** | 4 |
| **Source Video** | [Watch on YouTube](https://www.youtube.com/watch?v=QvkF1fyToP4) |

## Executive Summary

GovTech Singapore's Singpass team shares the multi-year journey of rebuilding the nation's digital identity infrastructure platform after pivoting from an early 'super-app storefront' ambition to prioritizing security and reliability in the wake of rising 2022 scams. Engineering Manager Yuan Lin details how a 10-person Core Platform team consolidated fragmented contractor clusters and autonomous full-stack squads onto a standardized, secure-by-default 'paved road' built on GitOps, canonical CI/CD guardrails, a three-cluster Kubernetes topology with ambient-mode service mesh and SPIFFE/SPIRE identity, and a Raft-based distributed NewSQL database. Lead Product Manager Adinda explains how platform-as-a-product discipline—bounding sprawl with a Rumelt-style strategy kernel, securing a June 2026 executive cutover date, tying work to business OKRs, and 'shoveling dirt' alongside tenant teams—enabled rapid delivery and organizational buy-in. The session concludes with an extensive Q&A covering SLO enforcement, tech-selection governance, securing multi-year funding without visible outages, data classification, privacy minimization, and future verifiable-credential exploration.

## Key Themes

`Platform Engineering` · `Zero-Trust Architecture` · `GitOps and CI/CD Governance` · `Platform as a Product` · `Distributed Databases` · `Digital Identity Reliability`

## Overall Takeaways

- Standardize lower-layer foundations ruthlessly to prevent entropy: allowing every squad to pick its own cloud stack, CI/CD, and governance model creates unsustainable M-by-N overhead and slows down delivery of higher-level product features.
- Platform rebuilding succeeds only when treated as a finite, bounded strategy rather than an endless migration backlog ('mopping the beach')—secure crown-jewel data first, funnel new code through CI guardrails, and lock in an executive cutover date.
- Replacing static secrets and manual database failovers with integrated platform primitives—such as SPIFFE/SPIRE short-lived certificates and Raft-replicated NewSQL—trades upfront technical complexity for permanent reductions in operational toil and 3 a.m. maintenance.
- Internal platforms live or die on developer trust and leadership sponsorship: connect technical initiatives directly to business OKRs, prove value incrementally over years, run cross-team reliability alignment sessions, and embed engineers directly with tenants before making demands.
- Security-by-default and least-privilege controls must extend beyond external attackers to address internal threats, endpoint compromise, and partner data minimization as Singpass evolves into Singapore's trusted operating system.

---

## Session Sharings & Key Pointers

### 1. Opening: Singpass' Journey and the Case for Internal Security Foundations

- **Speaker:** Leison (transcribed as Leon/Lissun), Head of Product, Singpass (GovTech Singapore) 
- **Timestamp:** [00:02:53](https://www.youtube.com/watch?v=QvkF1fyToP4&t=173s)

Leison traces Singpass' evolution from a pre-2018 login portal without a mobile app or National Digital Identity (NDI), through rapid COVID-19 SafeEntry adoption, to the 2022 realization that escalating online scams made Singpass a high-value 'honeypot.' Rather than expanding into an all-in-one government storefront, Singpass spent 2023 to 2025 securing and rebuilding its digital identity infrastructure to become Singapore's 'trusted operating system.' He frames internal endpoint and social-engineering threats as the catalyst for replacing ad-hoc team stacks with a centralized access-control and infrastructure layer.

#### Challenge to Solve

- Rising 2022 online scams turned Singpass into a high-value 'honeypot,' as account compromise enables access to critical services such as CPF transfers.
- Continuing the pre-2022 platform ambition of becoming a single storefront housing every government feature was untenable without first hardening core security.
- Internal threats—such as unattended laptops with admin privileges in coffee shops or social engineering targeting staff—create severe risk even when staff are trusted.
- Letting individual product teams build and maintain their own access-control and infrastructure stacks wastes engineering time and creates fragmented security postures.

#### Solution

- Pivoted multi-year priorities (2023–2025) from feature expansion to 'securing our house first' and rebuilding core digital identity infrastructure.
- Introduced centralized infrastructure layers providing access controls, gatekeeping, and review workflows shared across all Singpass teams.
- Shifted product teams off self-managed infrastructure stacks onto the central platform so they can spend more time on problem spaces and user value.

#### Lessons Learnt

- External shocks and threat landscapes dictate platform strategy: SafeEntry drove mass mobile adoption rapidly, while the 2022 scam surge forced an immediate shift from feature growth to defensive rebuilding.
- Product teams inevitably push back on centralized platforms at first due to perceived slowness and learning curves, but appreciate the reduced operational burden once onboarded.
- Securing internal developer and operator endpoints is just as critical as defending against external attackers when running national identity infrastructure.

#### Key Pointers

- Singpass mobile app launched in 2018 (growing to ~1.7M users, or ~20–30%, in year one) before surging to over 3M users via 2020 SafeEntry QR check-ins prior to the October 2020 TraceTogether mandate.
- Users log in with Singpass an average of 97 times per year (audience trivia question).
- Long-term vision: evolving Singpass into Singapore's 'trusted operating system' enabling citizens, businesses, and the broader economy.

### 2. What’s In A Platform? Rebuilding Singpass' Core Infrastructure

- **Speaker:** Yuan Lin, Engineering Manager, Core Platform, Singpass (GovTech Singapore) 
- **Timestamp:** [00:11:33](https://www.youtube.com/watch?v=QvkF1fyToP4&t=693s)

Yuan Lin recounts Singpass' infrastructure evolution across three phases: fragmented contractor-run clusters (2023), autonomous full-stack in-house squads burdened by M-by-N governance (2024), and the current 10-person Core Platform team building a secure-by-default 'paved road' (2025–2026). He details key architectural choices designed for a small team supporting critical national infrastructure, including canonical GitLab CI/CD guardrails, a three-cluster Kubernetes setup running ambient-mode service mesh with SPIFFE/SPIRE automated certificate rotation, and a Raft-based NewSQL database that eliminates active-passive failover toil.

#### Challenge to Solve

- 2023 contractor fragmentation left services split across two separate EKS clusters, an on-prem GDC cluster, and an all-Lambda AWS-native stack with no unified vision, lowering reliability as scams slowed migrations.
- In-house shift to full-stack autonomous squads (~40–50 developers owning CI/CD, cloud accounts, Git repos, ECS clusters, SRE, and SecOps) left a 3-person T3 governance team drowning in unsustainable M-by-N policy chasing.
- Maintaining legacy heterogeneity while delivering modern identity features (such as passkeys) distracted squads from application depth and forced Core Platform into a growing migration backlog.
- Operating stateful databases (PostgreSQL/MySQL) as Kubernetes StatefulSets introduces painful rolling restarts and 11 p.m.–3 a.m. scheduled failover maintenance, even with tools like Patroni.

#### Solution

- Standardized CI from the outside in via canonical GitLab groups, one strict flavor of trunk-based release engineering, single-policy security CI guardrails, centralized security observability UI, and a Central Artifact Repository (CAR) replacing scattered ECR/Nexus/GitLab registries.
- Deployed a three-cluster Kubernetes runtime (orchestrator with egress-only access to tenant and infrastructure clusters—no ingress back), running an ambient-mode service mesh with SPIRE-issued SPIFFE workload identities and default-deny policies.
- Built passwordless database authentication directly into the pod: a sidecar/subprocess listens to the SPIRE socket, swaps certificates, and sends SIGHUP to refresh connections hourly, eliminating static username/password secrets.
- Adopted a distributed NewSQL database using sharding, LSM-tree compaction, and strongly consistent Raft consensus across an odd number of fault-domain sites, fronted by a global service load balancer so writes/reads survive site drains with zero downtime.
- Standardized on pure GitOps (merge requests) for all provisioning and operations rather than building a custom internal developer portal UI.

#### Lessons Learnt

- Flexibility begets entropy: never experiment at the lower foundation tiers—give a capable team the mandate to standardize them so squads can innovate freely at upper product and AI layers.
- Give not what your tenants ask for: accommodating every team's preferred tool turns platform engineering into a 'pasar malam' supporting everything and nothing; observe real workflows and solve root causes centrally.
- Trading operational toil for technical complexity pays off for a 10-person team—investing in Raft-based NewSQL eliminated scheduled 3 a.m. database maintenance windows.
- Centralization and standardization require top-down engineering vision and executive backing; bottom-up platform centralization rarely succeeds.
- Design an integrated ecosystem around shared primitives (like one CA issuing SPIFFE identities) rather than wrapping a patchwork of unrelated tools.

#### Key Pointers

- Five-stage ('Score 1 to Score 5') roadmap: Score 1 (decentralized/manual AWS, current state) -> Score 2 (unified Core Platform on AWS) -> Score 3 (multi-cloud) -> Score 4 (on-prem hybrid) -> Score 5 (multi-site active-active treating cloud compute/storage as 'cattle').
- Defines 'multi-site' strictly by independent fault domains (power supply, physical location, utilities—e.g., Jurong vs East Coast) rather than multi-cloud buzzwords.
- Core Platform team size is ~10 engineers (up from 3 in the 2024 T3 Testing, Tooling, Training team); engineers Alex and Chester built the SPIRE-to-DB SIGHUP certificate-refresh integration.
- Notable design quote: 'Flexibility begets entropy' and 'At the lower levels of dependency, the fewer options you have, the more stability at the top.'

### 3. Leading Platform as a Product

- **Speaker:** Adinda, Lead Product Manager, Core Platform, Singpass (GovTech Singapore) 
- **Timestamp:** [00:34:00](https://www.youtube.com/watch?v=QvkF1fyToP4&t=2040s)

Adinda shares how a newly formed, 10-person platform team secured critical databases, implemented disaster recovery, launched central CI guardrails with an AI code reviewer, and delivered v1 central runtime and database platforms within 12 months despite an ambiguous, high-VUCA mandate. Using a strategy kernel of diagnosis, guiding policy, and coherent actions, she explains how the team stopped sprawl from outpacing delivery and rebuilt organizational trust after an earlier ticket-driven platform left squads wary of centralization.

#### Challenge to Solve

- Received an ambiguous 'blue sky' mandate—secure Singpass and make it reliable via a central platform—where traditional feature-scoring frameworks like RICE fail.
- Faced the 'mopping the beach' problem: sprawl from product teams kept growing faster than the platform team could build or migrate services, creating an unbounded moving target.
- Needed to overcome internal skepticism and past platform trauma from an earlier Singpass platform that required support tickets and two-week waits just to deploy.
- Platform products suffer from intangible deliverables, latent user impact, and opinionated developer customers—making internal adoption harder than consumer apps.

#### Solution

- Applied a strategy kernel (diagnosis, guiding policy, coherent actions) to turn an unbounded sprawl problem into a finite scope attacked by risk and difficulty.
- Secured non-negotiable 'crown jewel' databases first (deep cleaning, access lockdown, DR), funneled new builds through central CI security guardrails to ease audits, and lobbied for 6–12 months to lock in a June 2026 executive cutover requiring all new services to start on Core Platform.
- Migrated stateless runtime workloads first for immediate network-policy and observability leverage, while choosing to integrate rather than rebuild non-core services (email, scheduled jobs, message bus) to protect team focus.
- Ran the April 2025 'Singpass Reliability Offsite' (framed around business reliability rather than 'core platform') so siloed teams defined a shared North Star ('100% perfect journey') and unanimously voted internal-threat security as priority #1.
- Instituted a 'shovel the dirt' onboarding tradition requiring new platform engineers to spend 3–6 months pairing with tenant teams on migrations and code inspections (e.g., DB access flows, observability redaction) before imposing platform requirements.

#### Lessons Learnt

- Put your most senior, experienced product manager—not a junior PM or purely technical builder—on the platform team, because the hardest challenge is stakeholder trust, organizational framing, and business alignment.
- Plug the holes before bailing the boat: without freezing sprawl through an executive cutover date, platform migrations never finish.
- Platform teams must carry business OKRs rather than shipping-activity metrics; connect esoteric infra work directly to outcomes leadership funds.
- The product is not the cluster or IaC—it is every touchpoint and failure mode developers hit (such as failing to find logs). Owning slippages transparently (such as a 4-week deliverable delay) preserves trust.
- Give small platform teams fierce focus; defending scope against replacing commoditized tooling prevents burnout.

#### Key Pointers

- Delivery milestones: first 6 months delivered DB security, DR, central CI guardrails, and a popular AI code reviewer; month 12 delivered v1 central database and runtime platforms live.
- June 2026 cutover date—described as the cheapest, highest-leverage move to halt infrastructure sprawl.
- Memorable North Star framing from the April 2025 offsite: '100% perfect journey' (invisible auth, fast failure isolation, clear fallbacks)—containing zero infrastructure buzzwords.
- Closing axiom: 'A platform is only good when someone depends on it, and nobody will depend on something they cannot trust.'

### 4. Panel Q&A: Reliability, Governance, Product Strategy & Future of Digital Identity

- **Speaker:** Panel / Speakers (Leison, Yuan Lin, and Adinda, Singpass, GovTech Singapore) 
- **Timestamp:** [01:01:40](https://www.youtube.com/watch?v=QvkF1fyToP4&t=3700s)

The speakers field practitioner questions spanning SLO enforcement on unstable infrastructure, structured technology selection, securing multi-year funding with no visible public outages, guiding junior platform teams, and non-infra PM collaboration. They also address data classification, device-integrity policies, third-party data minimization, Sign with Singpass, and future directions including verifiable credentials, zero-knowledge proofs, and cross-border digital identity.

#### Challenge to Solve

- Enforcing reliability and SLOs on heterogeneous, failing infrastructure where teams lack concrete consequences for breaching targets.
- Evaluating new open-source and enterprise tools without creating platform fragmentation, bus-factor risk, or losing executive trust.
- Securing multi-year budget and headcount for foundational rebuilding when the public perceives no major Singpass outages.
- Building cloud-native platform competence in young teams that lack veteran ('graybeard') 2 a.m. incident experience.
- Balancing strict security and privacy policies (device integrity, partner data minimization, NRIC exposure risks) with user convenience for travelers and everyday apps.

#### Solution

- Enforced SLO accountability by requiring squads to sign off on rollout freezes upon violations and displaying weekly SLO dashboards on large screens at ~100-person all-hands ('closes') to spur peer accountability.
- Governed tool selection with a three-step Production Readiness Review (PRR): define the problem first, evaluate multiple options via a pros/cons decision matrix (no single-option ADRs), and run weekly team desk checks balancing vendor lock-in, enterprise support, toil, and bus-factor continuity.
- Deployed outside-in synthetic monitors to expose hidden availability gaps and built funding trust incrementally over two years (reliability reports -> CI security reports -> DB access -> full Core Platform).
- Co-created a repeatable table/field-level data classification framework with security using default-deny whitelisting; recommended co-locating mixed data tiers behind fine-grained zero-trust RBAC rather than air-gapping silos.
- Enforced partner data minimization through strict internal reviews, leveraged MyInfo and Sign with Singpass cryptographic certificates, and began exploring cross-border identity, verifiable credentials, and privacy-preserving approaches.

#### Lessons Learnt

- SLOs without consequences or visibility are 'just for fun'; pairing written rollout-freeze policies with leadership-endorsed public dashboards rapidly drives compliance.
- Junior infrastructure teams should avoid custom bleeding-edge builds—adopt boring, enterprise-supported off-the-shelf tools and mature CNCF templates while learning failure patterns from external peer orgs (e.g., CSIT).
- Non-infra PMs should not try to be the 11th engineer; their highest leverage is acting as the team's 'publicist' and translating deep technical choices into business value and leadership OKRs.
- Securing funding for invisible infrastructure requires two assets: someone who knows 'what good looks like' and a persistent champion building proof points with leadership over years.
- Security policy defaults to 'tighten down first, loosen later,' while relying on user reports alongside telemetry to catch edge cases like overseas device re-enrollment issues or over-reaching partner data requests.

#### Key Pointers

- Benchmarking recovery/uptime goals into business terms: translating active-active multi-site databases into 24/7 uptime and RTO under 3 hours.
- Pass the 'bus factor' test before choosing niche open-source tools; avoid vendor lock-in and prioritize enterprise support when operating national identity infrastructure.
- Future roadmap pillars (after 2–3 years focused on rebuilding/hardening): account lifecycle & accessible recovery, AI across dev/security/PM, new authentication form factors beyond QR/SMS/facial, and cross-border verifiable credentials.
- Singpass operates at the bleeding edge—occasionally hitting undocumented vendor limits—and sends frontier PMs (Samantha and Elizabeth) to global conferences to validate direction; team is actively hiring.

---

*Summarized with Gemini (`gemini-helium`) from the [GovTech Singapore STACK Meetups playlist](https://www.youtube.com/playlist?list=PLEpmxnWUCorme1Fke_7I5rZYUJhnkclGE).*
