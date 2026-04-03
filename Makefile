ENV ?= local

smoke:
	k6 run tests/smoke.test.js

load:
	k6 run tests/load.test.js -e ENV=$(ENV)

stress:
	k6 run tests/stress.test.js -e ENV=$(ENV)

soak:
	k6 run tests/soak.test.js -e ENV=$(ENV)

ci: smoke load

.PHONY: smoke load stress soak ci