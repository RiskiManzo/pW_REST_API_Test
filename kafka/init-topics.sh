#!/usr/bin/env bash
set -euo pipefail

create_topic() {
  docker exec kafka-ifg-test /opt/kafka/bin/kafka-topics.sh \
    --bootstrap-server localhost:9092 \
    --create --if-not-exists \
    --topic "$1" \
    --partitions 1 \
    --replication-factor 1
}

create_topic ifg-test
create_topic ifg-test-empty
