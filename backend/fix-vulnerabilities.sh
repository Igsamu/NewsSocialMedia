#!/bin/bash
cd /e/net/Angular/proyecto/backend
npm audit fix --force
git add package.json package-lock.json
git commit -m "fix: security vulnerabilities"
git push
