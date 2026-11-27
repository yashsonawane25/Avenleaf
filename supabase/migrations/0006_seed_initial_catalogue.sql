-- 0006_seed_initial_catalogue.sql
-- Idempotent original AVENLEAF starter catalogue, collections, bundles, roadmaps, blog, settings, policies, and email templates

-- 1. Categories
insert into public.categories (name, slug, description, icon_name, sort_order, is_active)
values
  ('AI & Systems', 'ai-systems', 'Production LLM orchestration, inference pipelines, and evaluation systems.', 'cpu', 1, true),
  ('Architecture', 'software-architecture', 'Distributed consensus, resilient service boundaries, and large-scale design.', 'layers', 2, true),
  ('Frontend & 3D', 'frontend-engineering', 'Modern React architectures, CSS 3D physics, and motion design.', 'sparkles', 3, true),
  ('Security', 'cybersecurity', 'Applied web application security, zero-trust auth, and row-level isolation.', 'shield', 4, true),
  ('Data & Postgres', 'databases-data', 'PostgreSQL internals, indexing, query planning, and analytics storage.', 'database', 5, true),
  ('Cloud & DevOps', 'devops-cloud', 'Observability, SRE practices, containers, and resilient deployments.', 'server', 6, true),
  ('Editorial Design', 'product-design', 'Design systems, Swiss typography grids, and spatial tactile interfaces.', 'pen-tool', 7, true),
  ('Engineering Craft', 'career-mastery', 'Technical leadership, architectural writing, and sustainable velocity.', 'compass', 8, true)
on conflict (slug) do nothing;

-- 2. Subcategories
insert into public.subcategories (category_id, name, slug, description, sort_order, is_active)
select c.id, v.name, v.slug, v.description, v.sort_order, true
from (
  values
    ('ai-systems', 'LLM Engineering', 'llm-engineering', 'Tool use, RAG evaluation, and reliability patterns.', 1),
    ('software-architecture', 'Distributed Systems', 'distributed-systems', 'Consensus, replication, and failure-mode engineering.', 1),
    ('frontend-engineering', 'Motion & 3D Web', 'creative-css', 'Spring physics, compositor layers, and tactile web craft.', 1),
    ('cybersecurity', 'Application Security', 'appsec', 'Threat modeling, RBAC, RLS, and OWASP defenses.', 1),
    ('databases-data', 'Postgres Internals', 'postgres-internals', 'MVCC, B-trees, GIN full-text search, and lock management.', 1),
    ('devops-cloud', 'Observability & SRE', 'observability', 'SLOs, distributed tracing, and incident response.', 1),
    ('product-design', 'Design Systems', 'design-systems', 'Tokens, semantic scales, and editorial hierarchy.', 1),
    ('career-mastery', 'Technical Writing', 'technical-writing', 'RFCs, design docs, and clarity for engineering teams.', 1)
) as v(cat_slug, name, slug, description, sort_order)
join public.categories c on c.slug = v.cat_slug
on conflict (slug) do nothing;

-- 3. Authors
insert into public.authors (name, slug, bio, role_title)
values
  ('Aarav Mehta', 'aarav-mehta', 'Systems architect focusing on fault-tolerant distributed backends and high-throughput storage engines.', 'Principal Systems Architect'),
  ('Nandini Rao', 'nandini-rao', 'Security engineer specializing in PostgreSQL isolation, cryptographic identity, and threat-driven code audits.', 'Staff Security Engineer'),
  ('Rohan Kulkarni', 'rohan-kulkarni', 'Frontend architect researching spring physics, Web platform APIs, and accessible editorial typography.', 'Lead Design Technologist'),
  ('Meera Krishnan', 'meera-krishnan', 'Database specialist with a decade tuning multi-terabyte PostgreSQL clusters and indexing pipelines.', 'Database Reliability Architect'),
  ('Kabir Verma', 'kabir-verma', 'Applied ML engineer building deterministic evaluation harnesses and multi-step agent architectures.', 'Applied AI Lead'),
  ('Elena Vasudev', 'elena-vasudev', 'Editorial art director crafting calm, tactile digital reading systems and timeless typographic grids.', 'Editorial Design Director')
on conflict (slug) do nothing;

-- 4. Books (12 original AVENLEAF monographs; first 10 appear in 3D orbit by default)
insert into public.books (
  slug, title, subtitle, author_id, category_id, subcategory_id,
  short_description, full_description, learning_outcomes, table_of_contents,
  difficulty, page_count, language, file_format, isbn, currency,
  price_minor, compare_at_minor, cover_image_path,
  cover_hex, spine_hex, endpaper_hex, base_tilt_deg,
  is_featured_orbit, orbit_order, is_new_release,
  seo_title, seo_description, seo_keywords, status, published_at
)
values
  (
    'systems-architecture-at-scale',
    'Systems Architecture at Scale',
    'Boundaries, backpressure, and predictable failure recovery',
    (select id from public.authors where slug = 'aarav-mehta'),
    (select id from public.categories where slug = 'software-architecture'),
    (select id from public.subcategories where slug = 'distributed-systems'),
    'A practical architectural monograph on designing resilient services, idempotent workflows, and failure-isolated storage boundaries.',
    'Modern backend reliability emerges from clear ownership boundaries rather than heroic operational patches. This handbook examines queue topology, idempotency keys, circuit breaking, schema evolution, and predictable latency budgets across distributed systems.',
    '["Model idempotent command pipelines and webhook deduplication","Design bounded contexts that minimize cross-service lock contention","Apply adaptive backpressure and tail-latency mitigation patterns","Structure architecture decision records for long-lived teams"]'::jsonb,
    '[{"chapter":"1. Boundaries Over Monolith vs. Micro","pages":"1-34"},{"chapter":"2. Idempotency & Deterministic State","pages":"35-78"},{"chapter":"3. Queues, Outbox & Backpressure","pages":"79-132"},{"chapter":"4. Graceful Degradation Patterns","pages":"133-196"}]'::jsonb,
    'advanced', 248, 'English', 'PDF', '978-81-98410-01-4', 'INR',
    99900, 129900, '/images/covers/systems-architecture-at-scale.svg',
    '#0B3D25', '#072918', '#DDE8D5', -2.4,
    true, 1, true,
    'Systems Architecture at Scale — AVENLEAF', 'Architectural monograph on resilient distributed systems and predictable failure recovery.',
    array['architecture', 'distributed systems', 'idempotency', 'reliability'], 'published', now()
  ),
  (
    'postgres-internals-production',
    'PostgreSQL Internals in Production',
    'MVCC, planner math, indexes, and zero-downtime migrations',
    (select id from public.authors where slug = 'meera-krishnan'),
    (select id from public.categories where slug = 'databases-data'),
    (select id from public.subcategories where slug = 'postgres-internals'),
    'Demystify PostgreSQL page layouts, vacuum mechanics, GIN/GiST indexes, and safe schema changes under live traffic.',
    'Understanding how PostgreSQL stores tuples, acquires locks, and estimates selectivity transforms slow queries into predictable millisecond paths. Every chapter pairs execution plan dissection with migration recipes.',
    '["Interpret EXPLAIN (ANALYZE, BUFFERS) output accurately","Choose optimal B-tree, partial, expression, and GIN indexes","Prevent vacuum bloat and wraparound stalls at scale","Execute zero-downtime column, constraint, and index rollouts"]'::jsonb,
    '[{"chapter":"1. Tuple Visibility & MVCC","pages":"1-42"},{"chapter":"2. Indexing Beyond Defaults","pages":"43-98"},{"chapter":"3. Planner Cost Models & Statistics","pages":"99-156"},{"chapter":"4. Zero-Downtime Migrations","pages":"157-212"}]'::jsonb,
    'intermediate', 212, 'English', 'PDF', '978-81-98410-02-1', 'INR',
    89900, 119900, '/images/covers/postgres-internals-production.svg',
    '#1D3557', '#13243B', '#E3ECF5', 1.8,
    true, 2, true,
    'PostgreSQL Internals in Production — AVENLEAF', 'Master MVCC, query planner math, indexing, and safe production migrations.',
    array['postgresql', 'indexes', 'mvcc', 'database performance'], 'published', now()
  ),
  (
    'spatial-interfaces-css-physics',
    'Spatial Interfaces & CSS Physics',
    'Spring solvers, compositor discipline, and tactile web typography',
    (select id from public.authors where slug = 'rohan-kulkarni'),
    (select id from public.categories where slug = 'frontend-engineering'),
    (select id from public.subcategories where slug = 'creative-css'),
    'Build editorial 3D interfaces that run at a locked 60fps without shipping multi-megabyte WebGL runtimes.',
    'Through careful CSS transform composition, critically damped springs, arc-length parameterized curves, and strict accessibility fallbacks, web interfaces can feel unmistakably physical while remaining sub-second fast.',
    '["Write deterministic multi-substep spring integrators in TypeScript","Construct 6-face CSS 3D hardware-accelerated book volumes","Build smooth orbit-to-grid layout morphs with zero CLS","Respect prefers-reduced-motion and low-power mobile fallbacks"]'::jsonb,
    '[{"chapter":"1. Tactile Paper & Lighting","pages":"1-32"},{"chapter":"2. Transform Matrices & 3D Depth","pages":"33-84"},{"chapter":"3. Spring Solvers Without Jitter","pages":"85-136"},{"chapter":"4. Motion Accessibility & Audits","pages":"137-184"}]'::jsonb,
    'intermediate', 184, 'English', 'PDF', '978-81-98410-03-8', 'INR',
    79900, 99900, '/images/covers/spatial-interfaces-css-physics.svg',
    '#5C3A21', '#3E2615', '#F0E4D7', -1.5,
    true, 3, false,
    'Spatial Interfaces & CSS Physics — AVENLEAF', 'Build 60fps physical web UIs with pure CSS 3D and spring physics.',
    array['css 3d', 'animation', 'spring physics', 'frontend'], 'published', now()
  ),
  (
    'applied-appsec-modern-web',
    'Applied Application Security',
    'OWASP defenses, session mechanics, and signed asset delivery',
    (select id from public.authors where slug = 'nandini-rao'),
    (select id from public.categories where slug = 'cybersecurity'),
    (select id from public.subcategories where slug = 'appsec'),
    'Practical threat modeling and hardening checklists for Next.js, SSR cookies, file uploads, and API boundaries.',
    'Security bugs rarely live in cryptographic primitives; they emerge at framework seams—stale JWT claims, permissive bucket policies, unvalidated webhooks, and leaky error messages. This guide closes every seam systematically.',
    '["Enforce verified server identity and step-up MFA boundaries","Construct strict CSP and security headers without breaking assets","Verify payment webhooks safely with constant-time HMAC checks","Eliminate SSRF, stored XSS, and horizontal IDOR bugs"]'::jsonb,
    '[{"chapter":"1. Threat Modeling Web Seams","pages":"1-36"},{"chapter":"2. Sessions, Cookies & Step-Up MFA","pages":"37-88"},{"chapter":"3. Server-Mediated Asset Streams","pages":"89-144"},{"chapter":"4. Adversarial Security Verification","pages":"145-204"}]'::jsonb,
    'intermediate', 204, 'English', 'PDF', '978-81-98410-04-5', 'INR',
    84900, 109900, '/images/covers/applied-appsec-modern-web.svg',
    '#3A2E39', '#251D24', '#EAE2E9', 2.6,
    true, 4, true,
    'Applied Application Security — AVENLEAF', 'Hands-on guide to OWASP defenses, auth hardening, and private delivery.',
    array['security', 'owasp', 'csp', 'authentication'], 'published', now()
  ),
  (
    'production-llm-orchestration',
    'Production LLM Orchestration',
    'Structured outputs, retrieval precision, and evaluation harnesses',
    (select id from public.authors where slug = 'kabir-verma'),
    (select id from public.categories where slug = 'ai-systems'),
    (select id from public.subcategories where slug = 'llm-engineering'),
    'Move beyond fragile prompt templates to deterministic schemas, hybrid search, cost telemetry, and regression suites.',
    'Shipping reliable AI systems requires engineering discipline: typed tool contracts, hybrid lexical-semantic retrieval, prompt caching, fallback routing, and automated golden datasets.',
    '["Design strict schema-validated tool-calling loops","Combine PostgreSQL FTS with dense retrieval cleanly","Measure precision, latency, and token cost per workflow","Catch regressions before deployment with eval harnesses"]'::jsonb,
    '[{"chapter":"1. Deterministic Contracts","pages":"1-40"},{"chapter":"2. Hybrid Retrieval Engineering","pages":"41-96"},{"chapter":"3. Agent Guardrails & State","pages":"97-152"},{"chapter":"4. Continuous Evaluation Suites","pages":"153-220"}]'::jsonb,
    'intermediate', 220, 'English', 'PDF', '978-81-98410-05-2', 'INR',
    94900, 124900, '/images/covers/production-llm-orchestration.svg',
    '#1E3A34', '#132622', '#DCEAE5', -2.8,
    true, 5, true,
    'Production LLM Orchestration — AVENLEAF', 'Build verifiable, schema-driven AI pipelines with robust evals.',
    array['llm', 'ai engineering', 'rag', 'evaluations'], 'published', now()
  ),
  (
    'design-systems-editorial-type',
    'Editorial Design Systems',
    'Warm surfaces, Swiss hierarchy, and multi-brand token architectures',
    (select id from public.authors where slug = 'elena-vasudev'),
    (select id from public.categories where slug = 'product-design'),
    (select id from public.subcategories where slug = 'design-systems'),
    'Bridge fine print editorial restraint with scalable UI component tokens, fluid spacing, and WCAG AA contrast precision.',
    'Digital products earn calm authority when color palettes breathe, type scales anchor hierarchy, and interactive components maintain consistent spatial rhythm across every breakpoint.',
    '["Author semantic CSS variable token systems in Tailwind v4","Pair display grotesks with readable body and tabular monospace","Audit color pairs systematically for WCAG 2.2 AA contrast","Document component invariants for multi-engineer teams"]'::jsonb,
    '[{"chapter":"1. Paper Tone & Ink Contrast","pages":"1-34"},{"chapter":"2. Typographic Scale & Rhythm","pages":"35-82"},{"chapter":"3. Composable Accessible Primitives","pages":"83-130"},{"chapter":"4. Responsive Fluidity Without Clutter","pages":"131-176"}]'::jsonb,
    'all', 176, 'English', 'PDF', '978-81-98410-06-9', 'INR',
    74900, 99900, '/images/covers/design-systems-editorial-type.svg',
    '#4A2C2A', '#311C1B', '#EFE2DF', 1.4,
    true, 6, false,
    'Editorial Design Systems — AVENLEAF', 'Warm-paper typography, token architecture, and accessible UI craft.',
    array['design system', 'typography', 'tokens', 'accessibility'], 'published', now()
  ),
  (
    'observability-and-slo-craft',
    'Observability & SRE Playbook',
    'Structured telemetry, trace context, and actionable error budgets',
    (select id from public.authors where slug = 'aarav-mehta'),
    (select id from public.categories where slug = 'devops-cloud'),
    (select id from public.subcategories where slug = 'observability'),
    'Replace noisy alert fatigue with high-signal structured logs, end-to-end correlation IDs, and honest reliability SLOs.',
    'When every request carries clean trace identifiers and error budgets guide release cadence, on-call shifts turn from firefighting into calm systems improvement.',
    '["Instrument high-cardinality events without exploding storage costs","Define user-centric SLIs and burn-rate alerting policies","Trace latency bottlenecks across Edge, API, and Postgres","Run blameless postmortems that produce durable fixes"]'::jsonb,
    '[{"chapter":"1. Designing Observable Paths","pages":"1-38"},{"chapter":"2. Correlation Across Services","pages":"39-89"},{"chapter":"3. Meaningful SLO Math","pages":"90-142"},{"chapter":"4. Incident Calm & Runbooks","pages":"143-192"}]'::jsonb,
    'intermediate', 192, 'English', 'PDF', '978-81-98410-07-6', 'INR',
    69900, 89900, '/images/covers/observability-and-slo-craft.svg',
    '#2C3639', '#1D2426', '#E1E7E8', -1.9,
    true, 7, false,
    'Observability & SRE Playbook — AVENLEAF', 'Build high-signal structured telemetry, tracing, and SLO governance.',
    array['observability', 'sre', 'logging', 'telemetry'], 'published', now()
  ),
  (
    'typescript-type-level-craft',
    'Type-Level Engineering in TypeScript',
    'Compile-time invariants, Zod boundaries, and zero-any codebases',
    (select id from public.authors where slug = 'rohan-kulkarni'),
    (select id from public.categories where slug = 'frontend-engineering'),
    (select id from public.subcategories where slug = 'creative-css'),
    'Use TypeScript strictness and runtime schema validation to make illegal application states unrepresentable.',
    'Combining discriminated unions, branded identifiers, and Zod contracts eliminates entire categories of null-pointer and serialization bugs before code ever reaches production.',
    '["Model state machines cleanly with discriminated unions","Guarantee minor-unit currency safety with branded types","Synchronize database schemas, Zod parsers, and UI forms","Profile and simplify slow type checker expressions"]'::jsonb,
    '[{"chapter":"1. Strict Compiler Foundations","pages":"1-36"},{"chapter":"2. Branded Domain Types","pages":"37-82"},{"chapter":"3. Boundary Validation with Zod","pages":"83-134"},{"chapter":"4. Keeping Types Fast & Readable","pages":"135-178"}]'::jsonb,
    'intermediate', 178, 'English', 'PDF', '978-81-98410-08-3', 'INR',
    64900, 84900, '/images/covers/typescript-type-level-craft.svg',
    '#3D405B', '#282A3C', '#E4E5EE', 2.2,
    true, 8, false,
    'Type-Level Engineering in TypeScript — AVENLEAF', 'Enforce domain invariants across UI, API, and Postgres with strict TypeScript.',
    array['typescript', 'zod', 'type safety', 'architecture'], 'published', now()
  ),
  (
    'zero-trust-auth-and-rls',
    'Zero-Trust Auth & Row Level Security',
    'Defense-in-depth multi-tenant isolation in Postgres & Supabase',
    (select id from public.authors where slug = 'nandini-rao'),
    (select id from public.categories where slug = 'cybersecurity'),
    (select id from public.subcategories where slug = 'appsec'),
    'Architect authentication flows, MFA enforcement, and PostgreSQL RLS policies that stay fast and auditable.',
    'Rather than trusting client claims or duplicating fragile access checks in every controller, encode ownership directly inside audited SQL policies paired with verified server sessions.',
    '["Avoid user_metadata authorization traps completely","Enforce aal2 MFA verification on sensitive admin routes","Optimize RLS subqueries with (select auth.uid()) wrapping","Write automated negative tests proving cross-tenant isolation"]'::jsonb,
    '[{"chapter":"1. Claims vs. Server Verification","pages":"1-34"},{"chapter":"2. Writing Fast RLS Policies","pages":"35-86"},{"chapter":"3. Private Buckets & Watermarking","pages":"87-140"},{"chapter":"4. Testing Security Boundaries","pages":"141-190"}]'::jsonb,
    'advanced', 190, 'English', 'PDF', '978-81-98410-09-0', 'INR',
    89900, 114900, '/images/covers/zero-trust-auth-and-rls.svg',
    '#1B4332', '#10291E', '#D8EAD9', -2.1,
    true, 9, true,
    'Zero-Trust Auth & Row Level Security — AVENLEAF', 'Build fast, testable PostgreSQL RLS and server-verified authentication.',
    array['rls', 'supabase', 'postgres security', 'mfa'], 'published', now()
  ),
  (
    'technical-writing-field-guide',
    'Technical Writing Field Guide',
    'Clear RFCs, architecture narratives, and durable documentation',
    (select id from public.authors where slug = 'elena-vasudev'),
    (select id from public.categories where slug = 'career-mastery'),
    (select id from public.subcategories where slug = 'technical-writing'),
    'Transform sprawling engineering context into crisp design documents, API contracts, and evergreen runbooks.',
    'Great engineering organizations think on paper. This guide provides templates, editing checklists, and structural patterns so readers grasp complex trade-offs in minutes.',
    '["Structure high-signal RFCs around constraints and alternatives","Eliminate ambiguity from API and error contract docs","Write release notes and postmortems engineers actually read","Maintain living docs alongside fast-moving repositories"]'::jsonb,
    '[{"chapter":"1. Clarity Under Complexity","pages":"1-30"},{"chapter":"2. Architecture Decision Records","pages":"31-76"},{"chapter":"3. API Contracts & Runbooks","pages":"77-122"},{"chapter":"4. Ruthless Editing Habits","pages":"123-164"}]'::jsonb,
    'all', 164, 'English', 'PDF', '978-81-98410-10-6', 'INR',
    49900, 69900, '/images/covers/technical-writing-field-guide.svg',
    '#4F3824', '#332316', '#EFE5DC', 1.1,
    true, 10, false,
    'Technical Writing Field Guide — AVENLEAF', 'Write sharper RFCs, ADRs, API specs, and engineering documentation.',
    array['technical writing', 'documentation', 'rfcs', 'craft'], 'published', now()
  ),
  (
    'distributed-consensus-primer',
    'Distributed Consensus Primer',
    'Quorums, clocks, leases, and linearizability made intuitive',
    (select id from public.authors where slug = 'aarav-mehta'),
    (select id from public.categories where slug = 'software-architecture'),
    (select id from public.subcategories where slug = 'distributed-systems'),
    'An open starter monograph explaining Raft leader election, fencing tokens, and clock skew through crisp diagrams.',
    'Start your systems library with a focused, example-driven tour of why distributed agreement is subtle—and how leases, monotonic terms, and logs keep cluster state consistent.',
    '["Reason cleanly about network partitions vs. process pauses","Understand leader leases and storage fencing tokens","Distinguish causal, sequential, and linearizable consistency"]'::jsonb,
    '[{"chapter":"1. Clocks & Partial Failure","pages":"1-28"},{"chapter":"2. Logs, Terms & Elections","pages":"29-68"},{"chapter":"3. Fencing Tokens in Practice","pages":"69-108"}]'::jsonb,
    'beginner', 108, 'English', 'PDF', '978-81-98410-11-3', 'INR',
    0, null, '/images/covers/distributed-consensus-primer.svg',
    '#22223B', '#161626', '#E3E3EE', -1.2,
    false, 11, false,
    'Distributed Consensus Primer — AVENLEAF', 'Free starter monograph on Raft, quorums, fencing tokens, and consistency.',
    array['consensus', 'raft', 'distributed systems', 'primer'], 'published', now()
  ),
  (
    'react-server-architecture',
    'React Server Architecture',
    'Streaming boundaries, Server Actions, and bundle budgets',
    (select id from public.authors where slug = 'rohan-kulkarni'),
    (select id from public.categories where slug = 'frontend-engineering'),
    (select id from public.subcategories where slug = 'creative-css'),
    'Design App Router hierarchies that keep secrets on the server, minimize client JavaScript, and stream crisp UI immediately.',
    'Treat the server-client boundary as a first-class architectural surface: push static structure and DB reads upward while isolating rich tactile client islands where interaction demands them.',
    '["Split Server and Client trees without waterfall requests","Validate Server Actions and Route Handlers uniformly","Keep client JS payloads lean under strict bundle budgets"]'::jsonb,
    '[{"chapter":"1. Thinking in RSC Trees","pages":"1-40"},{"chapter":"2. Mutations & Revalidation","pages":"41-92"},{"chapter":"3. Islands for 3D & Readers","pages":"93-146"},{"chapter":"4. Core Web Vitals Audits","pages":"147-196"}]'::jsonb,
    'intermediate', 196, 'English', 'PDF', '978-81-98410-12-0', 'INR',
    79900, 99900, '/images/covers/react-server-architecture.svg',
    '#2E294E', '#1D1A33', '#E4E2EF', 2.0,
    false, 12, true,
    'React Server Architecture — AVENLEAF', 'Master App Router composition, streaming boundaries, and performance.',
    array['react', 'nextjs', 'rsc', 'performance'], 'published', now()
  )
on conflict (slug) do nothing;

-- 5. Book versions (v1.0.0 for each book)
insert into public.book_versions (book_id, version_label, changelog, is_current)
select b.id, '1.0.0', 'Initial digital editorial release.', true
from public.books b
where not exists (
  select 1 from public.book_versions bv where bv.book_id = b.id
);

-- 6. Book previews (readable excerpts for every book)
insert into public.book_previews (book_id, excerpt_markdown, page_count)
select
  b.id,
  E'## Sample Chapter — ' || b.title || E'\n\n' ||
  b.short_description || E'\n\n' ||
  E'### Core Principle\n\n' ||
  b.full_description || E'\n\n' ||
  E'### What You Will Master\n\n' ||
  E'- Clear mental models backed by real production trade-offs\n' ||
  E'- Annotated architectural examples written for long-term maintainability\n' ||
  E'- Practical verification checklists you can run before every release\n\n' ||
  E'*Purchase the complete ' || b.page_count || E'-page edition to unlock the full watermarked PDF in your AVENLEAF library and offline reader.*',
  12
from public.books b
on conflict (book_id) do nothing;

-- 7. Curated Collections
insert into public.collections (title, slug, description, sort_order, status)
values
  ('Editorial Picks', 'editorial-picks', 'Essential AVENLEAF monographs selected for depth, craft, and lasting relevance.', 1, 'published'),
  ('Security & Data Foundations', 'security-and-data', 'Harden database isolation, web boundaries, and high-concurrency Postgres clusters.', 2, 'published'),
  ('Frontend & Design Craft', 'frontend-and-design-craft', 'Physical motion, editorial typography, and zero-bloat React architecture.', 3, 'published')
on conflict (slug) do nothing;

insert into public.collection_items (collection_id, book_id, sort_order)
select c.id, b.id, v.sort_order
from (
  values
    ('editorial-picks', 'systems-architecture-at-scale', 1),
    ('editorial-picks', 'postgres-internals-production', 2),
    ('editorial-picks', 'spatial-interfaces-css-physics', 3),
    ('editorial-picks', 'applied-appsec-modern-web', 4),
    ('security-and-data', 'postgres-internals-production', 1),
    ('security-and-data', 'applied-appsec-modern-web', 2),
    ('security-and-data', 'zero-trust-auth-and-rls', 3),
    ('frontend-and-design-craft', 'spatial-interfaces-css-physics', 1),
    ('frontend-and-design-craft', 'design-systems-editorial-type', 2),
    ('frontend-and-design-craft', 'react-server-architecture', 3),
    ('frontend-and-design-craft', 'typescript-type-level-craft', 4)
) as v(col_slug, book_slug, sort_order)
join public.collections c on c.slug = v.col_slug
join public.books b on b.slug = v.book_slug
on conflict (collection_id, book_id) do nothing;

-- 8. Bundles
insert into public.bundles (title, slug, subtitle, description, currency, price_minor, compare_at_minor, is_featured, status)
values
  (
    'Systems & Security Suite',
    'systems-security-suite',
    'Architecture + AppSec + Postgres + RLS (Save 25%)',
    'Four foundational handbooks for engineers responsible for production reliability, query tuning, and security isolation.',
    'INR', 269900, 364600, true, 'published'
  ),
  (
    'Design Engineer Studio Pack',
    'design-engineer-studio-pack',
    'CSS Physics + Design Systems + React + TypeScript',
    'Master editorial typography systems, 60fps 3D web physics, strict TypeScript modeling, and modern React Server Architecture.',
    'INR', 219900, 299600, true, 'published'
  ),
  (
    'Complete AVENLEAF Anthology',
    'complete-avenleaf-anthology',
    'Every published monograph in one lifetime bundle',
    'Full access to all 12 inaugural AVENLEAF titles covering Systems, Databases, Security, AI Orchestration, Frontend Craft, and Technical Writing.',
    'INR', 599900, 888900, true, 'published'
  )
on conflict (slug) do nothing;

insert into public.bundle_items (bundle_id, book_id, sort_order)
select bu.id, bo.id, v.sort_order
from (
  values
    ('systems-security-suite', 'systems-architecture-at-scale', 1),
    ('systems-security-suite', 'postgres-internals-production', 2),
    ('systems-security-suite', 'applied-appsec-modern-web', 3),
    ('systems-security-suite', 'zero-trust-auth-and-rls', 4),
    ('design-engineer-studio-pack', 'spatial-interfaces-css-physics', 1),
    ('design-engineer-studio-pack', 'design-systems-editorial-type', 2),
    ('design-engineer-studio-pack', 'react-server-architecture', 3),
    ('design-engineer-studio-pack', 'typescript-type-level-craft', 4)
) as v(bundle_slug, book_slug, sort_order)
join public.bundles bu on bu.slug = v.bundle_slug
join public.books bo on bo.slug = v.book_slug
on conflict (bundle_id, book_id) do nothing;

insert into public.bundle_items (bundle_id, book_id, sort_order)
select
  (select id from public.bundles where slug = 'complete-avenleaf-anthology'),
  b.id,
  b.orbit_order
from public.books b
where b.status = 'published'
on conflict (bundle_id, book_id) do nothing;

-- 9. Roadmaps
insert into public.roadmaps (title, slug, description, difficulty, estimated_hours, status)
values
  ('Backend & Security Architect Path', 'backend-security-architect-path', 'Move progressively from distributed consensus primitives through Postgres internals, threat modeling, and zero-trust RLS.', 'intermediate', 48, 'published'),
  ('Design & Motion Engineer Path', 'design-motion-engineer-path', 'Build calm editorial interfaces combining token systems, strict TypeScript boundaries, RSC streaming, and CSS 3D physics.', 'intermediate', 36, 'published'),
  ('Applied AI Systems Builder Path', 'applied-ai-systems-path', 'Pair LLM orchestration and evaluation harnesses with solid distributed architecture and observability discipline.', 'advanced', 40, 'published')
on conflict (slug) do nothing;

insert into public.roadmap_items (roadmap_id, book_id, step_order, milestone_note)
select r.id, b.id, v.step_order, v.note
from (
  values
    ('backend-security-architect-path', 'distributed-consensus-primer', 1, 'Build intuition for logs, leases, and partitions.'),
    ('backend-security-architect-path', 'postgres-internals-production', 2, 'Understand query plans, locking, and safe indexing.'),
    ('backend-security-architect-path', 'applied-appsec-modern-web', 3, 'Harden HTTP boundaries, auth sessions, and webhooks.'),
    ('backend-security-architect-path', 'zero-trust-auth-and-rls', 4, 'Enforce row-level tenant isolation directly in Postgres.'),
    ('design-motion-engineer-path', 'design-systems-editorial-type', 1, 'Establish paper-tone hierarchy and semantic tokens.'),
    ('design-motion-engineer-path', 'typescript-type-level-craft', 2, 'Enforce domain invariants before rendering pixels.'),
    ('design-motion-engineer-path', 'react-server-architecture', 3, 'Structure streaming Server & Client boundaries cleanly.'),
    ('design-motion-engineer-path', 'spatial-interfaces-css-physics', 4, 'Add spring-physics 3D craft without heavy bundles.'),
    ('applied-ai-systems-path', 'production-llm-orchestration', 1, 'Build deterministic tool contracts and retrieval evals.'),
    ('applied-ai-systems-path', 'systems-architecture-at-scale', 2, 'Add queues, idempotency, and graceful fallbacks.'),
    ('applied-ai-systems-path', 'observability-and-slo-craft', 3, 'Instrument latency, token telemetry, and SLO alerts.')
) as v(road_slug, book_slug, step_order, note)
join public.roadmaps r on r.slug = v.road_slug
join public.books b on b.slug = v.book_slug
on conflict (roadmap_id, book_id) do nothing;

-- 10. Blog Categories & Posts
insert into public.blog_categories (name, slug, description)
values
  ('Engineering Essays', 'engineering-essays', 'Deep dives into architecture, performance, and reliable software craft.'),
  ('Design Notes', 'design-notes', 'Typography, spatial web physics, and calm editorial interfaces.'),
  ('Security Briefs', 'security-briefs', 'Practical walkthroughs of auth, RLS, and digital asset protection.')
on conflict (slug) do nothing;

insert into public.blog_posts (slug, title, excerpt, content_markdown, category_id, tags, reading_time_minutes, seo_title, seo_description, status, published_at)
values
  (
    'why-warm-paper-matters-in-technical-publishing',
    'Why Warm Paper Matters in Technical Publishing',
    'Long-form technical reading deserves low-glare contrast, honest spacing, and interfaces that stay out of your way.',
    E'Technical books are not snackable feeds. When reading systems manuals or studying proofs for two hours at a time, sterile `#FFFFFF` backgrounds and neon SaaS chrome fatigue the eye.\n\nAt AVENLEAF, we grounded every reading surface on warm paper `#F4F1EA` paired with soft charcoal ink `#141414` and crisp editorial grids. The homepage celebrates tactile books in three-dimensional orbit; the reader strips everything back so your focus rests purely on the page.',
    (select id from public.blog_categories where slug = 'design-notes'),
    array['editorial', 'typography', 'design'], 4,
    'Why Warm Paper Matters — AVENLEAF Journal', 'Design philosophy behind the AVENLEAF warm-paper reading environment.',
    'published', now() - interval '12 days'
  ),
  (
    'pure-css-3d-book-physics-without-webgl-bloat',
    'Pure CSS 3D Book Physics Without WebGL Bloat',
    'How a single critically damped spring loop and 6-face HTML geometry achieve silky 60fps tactile interaction.',
    E'Shipping a full 3D canvas engine just to hover and inspect books hurts First Contentful Paint and battery life on mobile devices.\n\nInstead, AVENLEAF constructs each hardcover volume from six crisp CSS 3D planes animated through compositor-only `transform` matrices driven by a single `requestAnimationFrame` loop with four physics substeps per frame. Screen readers receive semantic landmarks, and reduced-motion visitors automatically see a calm curated grid.',
    (select id from public.blog_categories where slug = 'engineering-essays'),
    array['css 3d', 'performance', 'physics'], 6,
    'Pure CSS 3D Book Physics — AVENLEAF Journal', 'Inside the lightweight 60fps spring-physics architecture powering AVENLEAF.',
    'published', now() - interval '7 days'
  ),
  (
    'protecting-digital-editions-with-server-watermarks',
    'Protecting Digital Editions With Server Watermarks',
    'Why raw public bucket links leak paid books—and how private storage plus buyer-stamped PDFs close the gap.',
    E'A single leaked signed URL shouldn''t compromise an independent technical publisher. AVENLEAF isolates source PDFs inside a private bucket readable only by server administrators.\n\nEvery time a verified owner downloads or opens the in-browser reader, the backend verifies active entitlement, stamps a discrete license watermark onto the document footer, and logs delivery cleanly.',
    (select id from public.blog_categories where slug = 'security-briefs'),
    array['security', 'pdf', 'watermarking'], 5,
    'Server Watermarking for Digital Books — AVENLEAF Journal', 'How AVENLEAF isolates and watermarks digital monographs on delivery.',
    'published', now() - interval '3 days'
  )
on conflict (slug) do nothing;

-- 11. Public site settings
insert into public.site_settings (key, value, is_public)
values
  ('brand', '{"name":"AVENLEAF","tagline":"Knowledge Without Limits.","support_email":"support@avenleaf.store","default_currency":"INR"}'::jsonb, true),
  ('commerce_mode', '{"sales_enabled":false,"payment_adapter":"test","email_adapter":"test","notice":"Sandbox preview mode is active while live Razorpay and Gmail integrations remain paused."}'::jsonb, true),
  ('announcement_banner', '{"enabled":true,"text":"Inaugural digital editions available for preview & sandbox testing — live payments are paused prior to launch.","cta_label":"Explore Catalogue","cta_href":"/books"}'::jsonb, true)
on conflict (key) do nothing;

-- 12. Merchant policies
insert into public.merchant_policies (slug, title, content_markdown, version, is_published)
values
  ('privacy', 'Privacy Policy', E'# Privacy Policy\n\nAVENLEAF collects only the account, purchase, and reading preference information required to deliver your digital editions and maintain purchase licenses.\n\n- Verified email addresses are used for account security and transactional receipts.\n- Reading progress, bookmarks, and private notes remain scoped exclusively to your account via PostgreSQL Row Level Security.\n- You may request data export or account deletion at any time from Account Settings.', '1.0', true),
  ('terms', 'Terms of Service', E'# Terms of Service\n\nBy accessing AVENLEAF, you agree to use purchased digital publications solely for personal study unless a team license is explicitly granted.\n\nLive payment processing is currently disabled during pre-launch preview (`AVENLEAF_SALES_ENABLED=false`). Orders completed in sandbox/test mode do not settle real funds.', '1.0', true),
  ('refund', 'Refund Policy', E'# Refund Policy\n\nBecause AVENLEAF delivers irrevocable digital editions immediately upon checkout, refunds are evaluated case-by-case within 7 days if a technical defect prevents reading or a duplicate purchase occurred. Contact `support@avenleaf.store` with your order number.', '1.0', true),
  ('license', 'Digital License Terms', E'# Digital License Terms\n\nEach AVENLEAF edition grants a non-transferable, single-reader perpetual license to read online and download your watermarked PDF for personal devices. Redistribution, public hosting, or commercial resale is prohibited.', '1.0', true),
  ('shipping', 'Digital Delivery Policy', E'# Digital Delivery Policy\n\nAll AVENLEAF books, guides, and bundles are purely digital PDF publications—no physical shipping applies. Upon confirmed entitlement, editions unlock instantaneously inside `/library` and `/reader/[bookId]`.', '1.0', true)
on conflict (slug) do nothing;

-- 13. Email templates
insert into public.email_templates (key, name, subject_template, body_markdown)
values
  ('welcome', 'Welcome to AVENLEAF', 'Welcome to AVENLEAF — Knowledge Without Limits', E'Hello {{full_name}},\n\nWelcome to AVENLEAF. Confirm your email address to unlock digital library delivery and personalized reading notes.'),
  ('order-confirmation', 'Order Receipt & Library Unlock', 'Your AVENLEAF order {{order_number}} is ready', E'Thank you for your order `{{order_number}}`.\n\nYour editions are now unlocked inside your personal [AVENLEAF Library](/library).'),
  ('password-reset', 'Password Reset Notice', 'Reset your AVENLEAF password', E'Use the secure verification link sent to your inbox to set a new password for your AVENLEAF account.'),
  ('new-release', 'New Edition Release', 'New on AVENLEAF: {{book_title}}', E'A new technical monograph has arrived in the AVENLEAF reading room: **{{book_title}}**.')
on conflict (key) do nothing;

-- 14. Sample active coupon for testing checkout flow
insert into public.coupons (code, description, discount_type, discount_value, min_order_minor, max_uses, per_user_limit, is_active)
values
  ('AVENLEAF20', '20% inaugural editorial discount for orders above ₹500', 'percent', 20, 50000, 500, 1, true),
  ('READER100', 'Flat ₹100 off orders above ₹700', 'fixed_minor', 10000, 70000, 500, 1, true)
on conflict (code) do nothing;
