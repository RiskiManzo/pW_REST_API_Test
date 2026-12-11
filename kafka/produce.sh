#!/usr/bin/env bash
set -euo pipefail

docker exec -i kafka-ifg-test /opt/kafka/bin/kafka-console-producer.sh \
  --bootstrap-server localhost:9092 \
  --topic ifg-test <<'EOF'
{"id":1,"message":"IFG test 1"}
{"id":2,"message":"IFG test 2"}
{"id":3,"message":"IFG test 3"}
EOF
