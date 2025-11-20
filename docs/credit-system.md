# Credit System

Credits are stored in the `users` collection. Each API request deducts a configurable cost (default 1). Deduction is atomic using MongoDB findOneAndUpdate with a credits >= cost condition.

Logs stored in `api_logs` collection for audit.
