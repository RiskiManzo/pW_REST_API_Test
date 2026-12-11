import { test, expect } from "@playwright/test";
import { Kafka } from "kafkajs";

const TOPIC = "ifg-test";
const EMPTY_TOPIC = "ifg-test-empty";
const BROKERS = ["localhost:9092"];

test("TC_KAFKA_01 consume messages from topic ifg-test and check their content", async () => {
  test.setTimeout(60000);

  const kafka = new Kafka({
    clientId: "playwright-ifg-test",
    brokers: BROKERS,
  });
  const consumer = kafka.consumer({ groupId: `ifg-test-${Date.now()}` });
  const messages: Array<{ id: number; message: string }> = [];

  await consumer.connect();
  try {
    await consumer.subscribe({ topic: TOPIC, fromBeginning: true });

    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(resolve, 15000);
      consumer
        .run({
          eachMessage: async ({ message }) => {
            messages.push(JSON.parse(message.value!.toString()));
            clearTimeout(timer);
            resolve();
          },
        })
        .catch(reject);
    });
  } finally {
    await consumer.disconnect();
  }

  expect(messages.length).toBeGreaterThan(0);
  for (const msg of messages) {
    expect(msg.id).toBeDefined();
    expect(typeof msg.message).toBe("string");
  }
});

test("TC_KAFKA_02 consume an empty topic and get no messages", async () => {
  test.setTimeout(60000);

  const kafka = new Kafka({
    clientId: "playwright-ifg-test",
    brokers: BROKERS,
  });
  const consumer = kafka.consumer({
    groupId: `ifg-test-empty-${Date.now()}`,
  });
  const messages: string[] = [];

  await consumer.connect();
  try {
    await consumer.subscribe({ topic: EMPTY_TOPIC, fromBeginning: true });

    await new Promise<void>((resolve, reject) => {
      setTimeout(resolve, 8000);
      consumer
        .run({
          eachMessage: async ({ message }) => {
            messages.push(message.value!.toString());
          },
        })
        .catch(reject);
    });
  } finally {
    await consumer.disconnect();
  }

  expect(messages.length).toBe(0);
});
