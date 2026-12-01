import { ProjectCategory, Project } from "@/types";

export const projectCategories: ProjectCategory[] = [
  {
    "id": "automation",
    "name": "ENTERPRISE AI & AUTOMATION"
  },
  {
    "id": "agents",
    "name": "AGENTIC AI & MULTI-AGENT SYSTEMS"
  },
  {
    "id": "rag",
    "name": "ENTERPRISE RAG & VECTOR PLATFORMS"
  }
];

export const projects: Project[] = [
  {
    "id": "nexora_enterprise_os",
    "title": "NEXORA — The Autonomous Enterprise Operating System",
    "category": "agents",
    "desc": "Production-grade Autonomous Enterprise Operating System and Agentic DevOps Platform engineered with FastAPI, a 12-node LangGraph StateGraph orchestrator, Hybrid RAG (BM25 + pgvector + RRF), 4-scope enterprise memory, and a Next.js 15 Operations Control Center (OCC). Operates across two unified loops—Autonomous Business Operations and Multi-Cloud Agentic DevOps (AWS/Azure/GCP Terraform)—while enforcing strict deterministic governance: pure-Python Decimal ICP scoring with zero LLM financial math, prompt-injection quarantine, 4-role JWT RBAC, anti-replay HITL approval gates for ACV > $25K, and citation-grounded responses verified by 478 automated tests (92.3% coverage) and 6/6 passing CI evaluation gates.",
    "tags": [
      "LangGraph (12 Nodes)",
      "FastAPI",
      "Next.js 15",
      "Hybrid RAG (pgvector)",
      "Redis",
      "Terraform",
      "RBAC & HITL",
      "Docker"
    ],
    "url": "https://github.com/lokesh-repaka/nexora-enterprise-os",
    "liveUrl": "https://nexora-enterprise-os-mu.vercel.app",
    "theme": "purple"
  },
  {
    "id": "nova_enterprise",
    "title": "NovaEnterprise — Enterprise Knowledge & Decision Intelligence Platform",
    "category": "rag",
    "desc": "Enterprise-grade Decision & Knowledge Intelligence Platform engineered to answer complex cross-domain questions across relational records, knowledge graphs, and unstructured engineering postmortems. Built on the core principle that retrieval strategy is a routing decision rather than a library choice, the platform orchestrates a stateful 13-node LangGraph supervisor engine with dynamic multi-store query routing across Qdrant Hybrid Vector RAG (BM25 + Dense RRF), Neo4j/NetworkX typed knowledge graph traversals, and AST-governed PostgreSQL Text-to-SQL. Features bounded corrective retrieval (CRAG), strict prompt-injection quarantine envelopes, and two-phase deterministic verification nodes guaranteeing 100% citation attestation.",
    "tags": [
      "LangGraph (13 Nodes)",
      "GraphRAG",
      "Hybrid Vector (RRF)",
      "FastAPI",
      "Next.js 15",
      "Qdrant",
      "Neo4j",
      "PostgreSQL",
      "Docker"
    ],
    "url": "https://github.com/lokesh-repaka/NovaEnterprise",
    "liveUrl": "https://nova-enterprise-lokesh.vercel.app",
    "theme": "cyan"
  },
  {
    "id": "enterprise_ap",
    "title": "Enterprise AP Invoice Automation Platform (ApexAP)",
    "category": "automation",
    "desc": "Autonomous, audit-grade Accounts Payable Automation Platform engineered for multinational enterprises across the US and Europe. Transforms high-volume finance operations by eliminating manual data entry, detecting reconciliation anomalies, and executing automated 3-way purchase order matching (Invoice vs PO vs Goods Receipt) in seconds. Achieved an enterprise-grade 90.00% Straight-Through Processing (STP) rate\u2014drastically cutting cycle times from days to seconds while enforcing strict statutory tax compliance and 7-year tamper-proof immutable audit storage.",
    "tags": [
      "FastAPI",
      "Python 3.11",
      "React 18",
      "Azure East US 2",
      "3-Way PO Matching",
      "WORM Storage",
      "Docker",
      "Vercel"
    ],
    "url": "https://github.com/lokesh-repaka/enterprise-ap-invoice-automation",
    "liveUrl": "https://enterprise-ap-invoice-automation.vercel.app",
    "theme": "amber"
  },
  {
    "id": "clouddesk_support",
    "title": "CloudDesk \u2014 Autonomous Support Resolution Platform",
    "category": "agents",
    "desc": "Enterprise-grade AI Support Copilot and Autonomous Resolution Platform built for 24/7 mission-critical cloud SaaS operations. Orchestrates a coordinated multi-agent team that diagnoses complex technical issues, retrieves accurate product documentation, and formulates verified resolutions to reduce ticket resolution times by over 65%. Features deterministic financial governance and human supervisor approval gates for high-risk operations like billing adjustments and service refunds\u2014ensuring autonomous speed with zero risk of unauthorized account mutations.",
    "tags": [
      "LangGraph",
      "FastAPI",
      "Next.js 15",
      "Hybrid RAG",
      "Human-in-the-Loop",
      "Qdrant",
      "Redis",
      "Docker"
    ],
    "url": "https://github.com/lokesh-repaka/CloudDesk",
    "liveUrl": "https://clouddesk-lokesh.vercel.app",
    "theme": "blue"
  },
  {
    "id": "apexmotion_risk",
    "title": "ApexMotion \u2014 Supplier Risk Intelligence Platform",
    "category": "agents",
    "desc": "Executive-tier Supply Chain Disruption Intelligence & Operational Governance Platform engineered for a Tier-1 electric vehicle manufacturer managing 4,500 global suppliers across 38 countries. Uncovers hidden vulnerabilities by mapping complex multi-tier supply networks (400,000+ relationships), predicting disruption impacts weeks before factory shortages occur. Features automated financial exposure forecasting, precise inventory days-of-cover intelligence, and cryptographic executive spend approval gates for emergency mitigation budgets exceeding $100,000.",
    "tags": [
      "LangGraph",
      "FastAPI",
      "React 18",
      "Amazon Neptune",
      "Apache Kafka",
      "AWS KMS ECDSA",
      "OpenSearch",
      "Docker"
    ],
    "url": "https://github.com/lokesh-repaka/apexmotion-supplier-risk-intelligence",
    "liveUrl": "https://apexmotion-supplier-risk.vercel.app",
    "theme": "green"
  },
  {
    "id": "rag_studio",
    "title": "RAG Studio & DocuMind AI \u2014 17-Stage Visual Pipeline Architecture & Multi-Agent Optimization Platform",
    "category": "rag",
    "desc": "Enterprise visual RAG engineering platform purpose-built to eliminate guesswork and months of manual boilerplate when designing production retrieval-augmented generation systems. Features an interactive 17-Stage Visual Designer (RAGForge) spanning Cloud Selection, Ingestion, Semantic Chunking, Embeddings, Vector Stores, HyDE Query Processing, Hybrid RRF Retrieval, Context Compression, Cross-Encoder Reranking, Generation, Routing, Memory, RAGAS Evaluation, Observability, NeMo Guardrails, HITL Governance, and 1-Click Code Generation (Terraform, Kubernetes, Docker, Python). Paired with an autonomous 6-specialist LangGraph optimization swarm (AutoRAG Architect) that empirically benchmarks pipeline permutations to drive hallucinations below 1.2%, plus a production reference enterprise documentation Q&A engine (DocuMind AI) delivering sub-second hybrid search.",
    "tags": [
      "17-Stage Designer",
      "Next.js 14",
      "FastAPI",
      "LangGraph",
      "Qdrant",
      "RAGAS",
      "Terraform",
      "Kubernetes"
    ],
    "url": "",
    "liveUrl": "https://rag-studio-web-three.vercel.app/designer",
    "theme": "purple"
  },
  {
    "id": "anomaly_engine",
    "title": "AnomalyEngine \u2014 Enterprise Multi-Tier Financial Fraud & Risk Detection Platform",
    "category": "automation",
    "desc": "High-throughput financial fraud and risk detection engine engineered for mission-critical banking ledgers and enterprise payment rails. Screens transactions in sub-15ms P99 latency across a 5-tier defense pipeline combining deterministic statutory compliance rules, dynamic vendor contract validations, statistical rolling baselines (Welford Z-scores), and unsupervised Isolation Forest machine learning. Automatically synthesizes explainable GenAI compliance dossiers for flagged incidents, accelerating regulatory audit triage while guaranteeing zero generative math on financial limits.\n\n\u26a0\ufe0f Deployment Note: In this live serverless cloud demonstration, the 842 MB Laya neural decision engine operates in high-speed simulated API mode to comply with serverless execution boundaries, while Tiers 1, 1b, 2, and 3 (Isolation Forest ML) and LLM explainability execute live in real time.",
    "tags": [
      "FastAPI",
      "Python 3.12",
      "React 18",
      "Scikit-Learn",
      "Isolation Forest",
      "Sub-15ms P99",
      "GenAI Audit",
      "Vercel"
    ],
    "url": "https://github.com/lokesh-repaka/anomaly-engine",
    "liveUrl": "https://anomaly-engine-two.vercel.app",
    "theme": "cyan"
  }
];
