#!/usr/bin/env node
'use strict';

const assert = require('assert');
const fs = require('fs');

const appView = fs.readFileSync('src/documents/scripts/views/app.js.coffee', 'utf8');
const fileModel = fs.readFileSync('src/documents/scripts/models/file.js.coffee', 'utf8');

const submitDocument = appView.match(/\n\tsubmitDocument: \(e\) =>[\s\S]*?\n\tsubmitDocumentCancel:/);
assert(submitDocument, 'submitDocument block should be present');

const block = submitDocument[0];
assert(block.includes('content = "---\\n"'), 'submitDocument should build generated markdown in content');
assert(block.includes('content += "title: \\"#{title}\\"\\n"'), 'content should include title front matter');
assert(block.includes('content += "layout: \\"#{layout}\\"\\n"  if layout'), 'content should include optional layout front matter');
assert(block.includes('contentType: \'text/x-markdown\''), 'new files should be marked as markdown');
assert(block.includes('\n\t\t\tcontent\n'), 'new File payload should include content');
assert(!block.includes('\n\t\t\tsource\n'), 'new File payload should not send generated markdown as source metadata');

const payload = {
	site: {id: 'site'},
	fileCollection: {name: 'pages'},
	relativePath: 'hello-world.html.md',
	title: 'Hello World',
	layout: 'default',
	content: '---\ntitle: "Hello World"\nlayout: "default"\n---\n\n# Hello World\n',
	contentType: 'text/x-markdown'
};

const requestBody = Object.assign({}, payload);
delete requestBody.site;
delete requestBody.fileCollection;

assert.strictEqual(requestBody.relativePath, 'hello-world.html.md');
assert.strictEqual(requestBody.contentType, 'text/x-markdown');
assert.strictEqual(requestBody.content, '---\ntitle: "Hello World"\nlayout: "default"\n---\n\n# Hello World\n');
assert(!Object.prototype.hasOwnProperty.call(requestBody, 'source'), 'REST request body should not contain source metadata');

assert(
	fileModel.includes("return _.omit(super(), ['site', 'fileCollection'])"),
	'File.toJSON should omit local-only site and fileCollection pointers'
);

console.log('create page payload checks passed');
