# Full-stack playground

A full-stack app (`backend`, `bff`, `crm`, `postgres`) fronted by `nginx`, used for learning Docker, Docker Compose, nginx and Kubernetes hands-on.

## TODO

- [x] AWS project: a weekend build with Lambda, SQS and DynamoDB, deployed with Terraform. Done: [aws-contacts-pipeline](https://github.com/thobbyAk/aws-contacts-pipeline)
- [ ] Redis high availability, locally: run a primary and a replica in Docker Compose, kill the primary, and watch what happens to the bff. Then add Sentinel and watch the automatic failover.
- [X] [Redis on Kubernetes: run Redis (primary, replicas and Sentinel) as a StatefulSet using a Helm chart or an operator, after the AWS project.](https://github.com/thobbyAk/playground-k8s.git)
