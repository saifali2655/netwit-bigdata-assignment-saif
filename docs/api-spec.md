# API Specification

## Authentication
All requests must include header:
```
x-api-key: <your_api_key>
```

## Endpoints
- GET /api/data
- POST /admin/create-user
- POST /admin/assign-credits
- GET /admin/user/:api_key

See server.js for details of parameters and behavior.
