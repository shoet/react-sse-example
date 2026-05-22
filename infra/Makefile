.DEFAULT_GOAL := help

.PHONY: help
help: ## Show options
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
    awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

.PHONY: deploy_backend
deploy_backend: ## DeployBackend
	npx cdk deploy react-sse-example-backend --require-approval never

.PHONY: logs_backend
logs_backend: ## Tail backend logs
	aws logs tail --follow /aws/lambda/react-sse-example-backend-ApiLambda --format short

