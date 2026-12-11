# playwright_api_test

API test project for a technical assessment. The REST tests use Playwright as both producer and consumer, and the Kafka tests use Playwright as a consumer.

## Overview

| Part     | Playwright's role                                                      | Data source                                                         |
| -------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------- |
| REST API | Producer (sends new data with POST) and consumer (reads data with GET) | JSONPlaceholder (`jsonplaceholder.typicode.com`), no API key needed |
| Kafka    | Consumer (reads messages from the `ifg-test` topic)                    | Local Kafka broker running in Docker                                |

## Prerequisites

- **Node.js** (tested with version 26)
- **Docker Desktop**, needed only for the Kafka part

## Installation

```bash
npm install
```

The API tests do not need a browser, so there is no need to run `npx playwright install`.

## Running the REST Tests

```bash
npm test
```

This runs all tests. The Kafka tests need a running broker, so start Kafka first.

## Running the Kafka Tests

1. **Start the Kafka broker** (Docker Desktop must be open):

   ```bash
   docker compose -f kafka/docker-compose.yml up -d
   ```

2. **Create the topics** (safe to run more than once):

   ```bash
   ./kafka/init-topics.sh
   ```

3. **Send test messages** to the `ifg-test` topic:

   ```bash
   ./kafka/produce.sh
   ```

4. **Run the tests:**

   ```bash
   npm test
   ```

5. **Stop the broker** when you are done:

   ```bash
   docker compose -f kafka/docker-compose.yml down
   ```

## Test Cases

| ID          | Part  | Scenario                                   | Verification                                                      |
| ----------- | ----- | ------------------------------------------ | ----------------------------------------------------------------- |
| TC_REST_01  | REST  | POST three records from `data/post.json`   | Status 201, response matches the data sent                        |
| TC_REST_02  | REST  | GET existing data (id 1)                   | Status 200, `id` is 1, `title` is a non-empty string              |
| TC_REST_03  | REST  | GET a missing id (9999)                    | Status 404                                                        |
| TC_KAFKA_01 | Kafka | Consume messages from the `ifg-test` topic | At least one message received, valid JSON, has `id` and `message` |
| TC_KAFKA_02 | Kafka | Consume the empty `ifg-test-empty` topic   | No messages received within 8 seconds                             |

## Project Structure

```
playwright_api_test/
├── data/
│   └── post.json           # Dataset for the POST tests
├── kafka/
│   ├── docker-compose.yml  # Single-node Kafka broker
│   ├── init-topics.sh      # Creates the ifg-test and ifg-test-empty topics
│   └── produce.sh          # Sends test messages to the ifg-test topic
├── tests/
│   ├── kafka/
│   │   └── kafka.spec.ts   # TC_KAFKA_01 and TC_KAFKA_02
│   └── rest/
│       └── rest.spec.ts    # TC_REST_01 to TC_REST_03
├── playwright.config.ts
├── tsconfig.json
└── package.json
```

## Notes

- **POST data is not saved** on JSONPlaceholder. That is why the GET test reads id 1, which already exists, instead of the id returned by POST.
- **The Kafka tests** read from the beginning of the topic (`fromBeginning`). TC_KAFKA_01 stops after receiving one message or after 15 seconds. TC_KAFKA_02 waits 8 seconds on an empty topic and expects nothing.
- **The HTML report** is written to `playwright-report/` after each run.
- **The broker address** in `tests/kafka/kafka.spec.ts` is hardcoded as `localhost:9092`.

## Test Result

All 7 tests pass on a local run: 5 REST tests and 2 Kafka tests.
