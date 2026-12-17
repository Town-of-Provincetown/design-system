// Reuse PierKeeper's synthetic API dispatcher without starting Playwright Test or a backend.
// Isolate the pure mock and its data in memory. Fail if the fixture boundary changes.
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { createInterface } from 'node:readline';
import { join } from 'node:path';

const load = file => readFileSync(join(process.argv[2], 'e2e/console-v2', file),'utf8');
const fixture = load('fixtures.ts');
const start = fixture.indexOf('function json(');
const end = fixture.indexOf('async function installEnvBannerTransform');
if (start < 0 || end <= start) throw Error('Check the PierKeeper fixture adapter');
const data = load('mockData.ts');
const code = stripTypeScriptTypes(data + '\nconst PNG_1X1_TRANSPARENT = Buffer.alloc(0);\n' +
  fixture.slice(start,end) + '\nexport { dispatchApiRoute };');
const {createMockState,dispatchApiRoute,IDS} = await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
let state;
for await (const line of createInterface({input:process.stdin})) {
  const request = JSON.parse(line);
  if (request.persona) {
    state = createMockState(request.persona);
    console.log(JSON.stringify(IDS));
    continue;
  }
  let reply;
  const route = {
    request: () => ({method:()=>request.method,url:()=>request.url,postData:()=>null}),
    fulfill: async ({status=200,body='',contentType}) => {
      reply={status, body:typeof body==='string'?body:'', contentType};
    }
  };
  try {
    await dispatchApiRoute(route,state,{expectedExact:[],expectedRules:[]});
  } catch {
    reply = {status:500};
  }
  console.log(JSON.stringify(reply || {status:500}));
}
