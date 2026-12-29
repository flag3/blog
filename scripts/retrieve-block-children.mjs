import fs from 'node:fs';
import { setTimeout } from 'node:timers/promises';
import { Client } from '@notionhq/client';

const notion = new Client({
  auth: process.env.NOTION_API_SECRET,
  notionVersion: '2026-03-11',
});

const requestDuration = 300;

const pageId = process.argv
  .find((arg) => arg.startsWith('--pageId='))
  .replace('--pageId=', '');

const outputDir = `tmp/${pageId}`;
fs.rmSync(outputDir, { recursive: true, force: true });
fs.mkdirSync(outputDir, { recursive: true });

const retry = (maxRetries, fn) => {
  return fn().catch((error) => {
    if (maxRetries <= 0) {
      throw error;
    }
    return retry(maxRetries - 1, fn);
  });
};

const retrieveAndWriteBlockChildren = async (blockId) => {
  const params = { block_id: blockId };

  let results = [];

  while (true) {
    // For Notion API Requests limits
    // See https://developers.notion.com/reference/request-limits
    await setTimeout(requestDuration);

    const res = await retry(3, () => notion.blocks.children.list(params));

    results = results.concat(res.results);

    if (!res.has_more) {
      break;
    }

    params['start_cursor'] = res.next_cursor;
  }

  fs.writeFileSync(`${outputDir}/${blockId}.json`, JSON.stringify(results));

  results.forEach(async (block) => {
    if (
      block.type === 'synced_block' &&
      block.synced_block.synced_from &&
      block.synced_block.synced_from.block_id
    ) {
      await retrieveAndWriteBlock(block.synced_block.synced_from.block_id);
    } else if (block.has_children) {
      await retrieveAndWriteBlockChildren(block.id);
    }
  });
};

const retrieveAndWriteBlock = async (blockId) => {
  const params = { block_id: blockId };

  // For Notion API Requests limits
  // See https://developers.notion.com/reference/request-limits
  await setTimeout(requestDuration);

  const block = await retry(3, () => notion.blocks.retrieve(params));

  fs.writeFileSync(`${outputDir}/${blockId}.json`, JSON.stringify(block));

  if (block.has_children) {
    await retrieveAndWriteBlockChildren(block.id);
  }
};

await retrieveAndWriteBlockChildren(pageId);
