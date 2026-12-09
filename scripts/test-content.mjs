import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {renderContent,arrayAt} from './content.mjs';
import {validateContent} from '../site/content-schema.mjs';
const root=new URL('../site/',import.meta.url);
const base=JSON.parse(await fs.readFile(new URL('content/defaults.json',root),'utf8'));
const sample=structuredClone(base);
sample.projects[0]={...sample.projects[0],title1:'新的作品 <标题>',title2:'第二行 & 更多',description:'中文介绍 "引号"\n换行 <script> & 测试',catalogTitle:'我的作品\n测试',catalogDescription:'新的目录说明',cover:'/assets/uploads/test-cover.webp',icon:'/assets/uploads/test-icon.webp',video:'',href:''};
validateContent(sample);
const html=renderContent(await fs.readFile(new URL('index.html',root),'utf8'),'index.html',sample,base);
const work=html.slice(html.indexOf('<section id="work"'),html.indexOf('</section>',html.indexOf('<section id="work"')));
const awards=html.slice(html.indexOf('<section id="awards"'),html.indexOf('</section>',html.indexOf('<section id="awards"')));
assert(work.includes('新的作品 &lt;标题&gt;'));assert(work.includes('第二行 &amp; 更多'));assert(work.includes('中文介绍 &quot;引号&quot;\n换行 &lt;script&gt; &amp; 测试'));assert(work.includes('/assets/uploads/test-cover.webp'));assert(!work.includes('aiid-cover-compatible.mp4'));assert(awards.includes('我的作品\n测试'));assert(awards.includes('新的目录说明'));
const rel='_next/static/chunks/app/page-52bc2242563ce759.js';
const js=renderContent(await fs.readFile(new URL(rel,root),'utf8'),rel,sample,base);new vm.Script(js);
const works=arrayAt(js,'g=',';function h()',js.indexOf('4312:')).data;
assert.deepEqual(works[0].titleLines,[sample.projects[0].title1,sample.projects[0].title2]);assert.equal(works[0].cover,sample.projects[0].cover);assert.equal(works[0].video,'');assert.equal(works[0].href,'');
const invalid=structuredClone(sample);invalid.projects[0].href='javascript:alert(1)';assert.throws(()=>validateContent(invalid));invalid.projects[0].href='https://example.com';invalid.projects[0].cover='/assets/../admin/index.html';assert.throws(()=>validateContent(invalid));
console.log('Content tests passed: SSR/client parity, Chinese and HTML escaping, image replacement, disabled video/link and unsafe data rejection.');

// Additional catalog entries must survive old data, SSR and client hydration.
const expanded=structuredClone(sample);
expanded.pages.catalog.entries=[{id:'new-one',title:'新增目录\n<设计>',description:'中文说明 & "引号"'},{id:'new-two',title:'第二个目录',description:''}];
validateContent(expanded);
const expandedHtml=renderContent(await fs.readFile(new URL('index.html',root),'utf8'),'index.html',expanded,base);
const start=expandedHtml.indexOf('<section id="awards"'),section=expandedHtml.slice(start,expandedHtml.indexOf('</section>',start));
assert.equal((section.match(/class="award-directory-row"/g)||[]).length,6);
assert(section.includes('新增目录\n&lt;设计&gt;'));assert(section.includes('中文说明 &amp; &quot;引号&quot;'));
const expandedJs=renderContent(await fs.readFile(new URL(rel,root),'utf8'),rel,expanded,base);new vm.Script(expandedJs);
const catalog=arrayAt(expandedJs,'f=',',p=[',expandedJs.indexOf('6527:')).data;
assert.equal(catalog.length,6);assert.equal(catalog[4].award,expanded.pages.catalog.entries[0].title);assert.equal(catalog[5].project,'');
assert.equal(expanded.projects.length,4);
const legacy=structuredClone(expanded);delete legacy.pages.catalog.entries;assert.deepEqual(validateContent(legacy).pages.catalog.entries,[]);
const duplicate=structuredClone(expanded);duplicate.pages.catalog.entries[1].id='new-one';assert.throws(()=>validateContent(duplicate));
console.log('Catalog additions passed: legacy migration, multiple entries, SSR/client parity, escaped text, empty descriptions and duplicate rejection.');

const player=structuredClone(sample);player.projects[3].href='https://qinhanyu307-commits.github.io/portfolio/watch/lookie/';player.projects[3].linkTarget='_self';validateContent(player);
const playerJs=renderContent(await fs.readFile(new URL(rel,root),'utf8'),rel,player,base);new vm.Script(playerJs);
const playerWorks=arrayAt(playerJs,'g=',';function h()',playerJs.indexOf('4312:')).data;
assert.equal(playerWorks[3].linkTarget,'_self');assert.equal(playerWorks[3].href,player.projects[3].href);assert(playerJs.includes('window.open(e.href,e.linkTarget||"_blank"'));assert(!playerJs.includes('window.open(e.href,"_blank","noopener,noreferrer")'));assert(playerJs.includes('g[e].video&&window.__PORTFOLIO_START_PREVIEW__?.('));assert(!playerJs.includes('g[e].video&&n&&l.Ay.to(n,{opacity:0'));
player.projects[3].linkTarget='_top';assert.throws(()=>validateContent(player));
console.log('Video link passed: same-tab target, saved player URL, cover preservation without hover video and invalid target rejection.');

await import("./test-work-media.mjs");

await import("./test-case-delivery.mjs");
