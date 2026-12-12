import {test} from 'node:test';
import assert from 'node:assert/strict';
import {deflateSync} from 'node:zlib';
import {prepareHidden,unpackHidden,MAX_ORIGINAL_BYTES,COMPRESSED_MAGIC} from '../src/compression.js';
const packet=raw=>Uint8Array.from([...COMPRESSED_MAGIC,...deflateSync(raw)]);
test('existing DEFLATE packets and exact limit remain compatible',async()=>{
 const text='秘密'.repeat(5000);const bytes=new TextEncoder().encode(text);
 assert.equal(bytes.length,MAX_ORIGINAL_BYTES);
 assert.equal(await unpackHidden(packet(bytes)),text);
 const newPacket=await prepareHidden(text,true);
 assert.equal(newPacket.compressed,true);
 assert.equal(await unpackHidden(newPacket.body),text);
 assert.equal(await unpackHidden(new TextEncoder().encode('旧形式')), '旧形式');
});
test('reject oversized expanded output, oversized raw data, and invalid streams',async()=>{
 await assert.rejects(unpackHidden(packet(Buffer.alloc(MAX_ORIGINAL_BYTES+1,65))),/上限/);
 await assert.rejects(unpackHidden(packet(Buffer.alloc(2*1024*1024,65))),/上限/);
 await assert.rejects(unpackHidden(new Uint8Array(MAX_ORIGINAL_BYTES+1).fill(65)),/上限/);
 await assert.rejects(unpackHidden(Uint8Array.from([...COMPRESSED_MAGIC,1,2,3])));
});
