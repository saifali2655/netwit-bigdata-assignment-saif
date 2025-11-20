# Architecture & Ingestion Plan

(Full architecture & ingestion plan as prepared for the assignment)


Short summary (1 line): Complete architecture and a practical ingestion pipeline plan (with runnable PySpark + ClickHouse examples) to demonstrate handling of multi-format large datasets, normalization, deduplication, incremental loads, and routing data to a credit-regulated API layer.

Components:
- Ingestion: Node.js scripts (or PySpark for larger scale)
- Storage: MongoDB (or ClickHouse for analytics)
- API: Express
- Credit System: Middleware with atomic deduction
- Monitoring: Prometheus/Grafana (optional)
