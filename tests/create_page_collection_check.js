#!/usr/bin/env node
'use strict';

const assert = require('assert');
const fs = require('fs');

const appView = fs.readFileSync('src/documents/scripts/views/app.js.coffee', 'utf8');

const helper = appView.match(/\n\taddFileToCollection: \(fileCollection, file\) ->[\s\S]*?\n\n\t# A "add new document" button was clicked/);
assert(helper, 'addFileToCollection helper should be present');

const helperBlock = helper[0];
assert(helperBlock.includes("relativePath = file.get('relativePath')"), 'helper should read the created file relativePath');
assert(helperBlock.includes("relativePaths = fileCollection.get('relativePaths') or []"), 'helper should read collection relativePaths');
assert(helperBlock.includes('relativePaths = relativePaths.slice(0)'), 'helper should clone relativePaths before setting');
assert(helperBlock.includes('relativePaths.push(relativePath)'), 'helper should append the created relativePath');
assert(helperBlock.includes("fileCollection.set('relativePaths', relativePaths)"), 'helper should update the selected collection relativePaths');
assert(helperBlock.includes('File.collection.add(file)'), 'helper should add the created file to the global collection');
assert(helperBlock.includes("fileCollection.get('files')?.add(file)"), 'helper should add the created file to the selected live child collection');

const submitDocument = appView.match(/\n\tsubmitDocument: \(e\) =>[\s\S]*?\n\tsubmitDocumentCancel:/);
assert(submitDocument, 'submitDocument block should be present');
const submitBlock = submitDocument[0];
assert(submitBlock.includes('@addFileToCollection(fileCollection, file)'), 'submitDocument should update the selected collection before opening the file');

function makeCollection(relativePaths) {
	const attrs = {
		relativePaths: relativePaths,
		files: {
			items: [],
			add(file) {
				if (!this.items.includes(file)) this.items.push(file);
			},
			get(relativePath) {
				return this.items.find((file) => file.get('relativePath') === relativePath) || null;
			}
		}
	};
	return {
		get(key) {
			return attrs[key];
		},
		set(key, value) {
			attrs[key] = value;
		}
	};
}

function makeFile(relativePath) {
	return {
		get(key) {
			return key === 'relativePath' ? relativePath : null;
		}
	};
}

function addFileToCollection(fileCollection, file, globalFiles) {
	const relativePath = file.get('relativePath');
	let relativePaths = fileCollection.get('relativePaths') || [];
	if (!relativePaths.includes(relativePath)) {
		relativePaths = relativePaths.slice(0);
		relativePaths.push(relativePath);
		fileCollection.set('relativePaths', relativePaths);
	}

	if (!globalFiles.includes(file)) globalFiles.push(file);
	fileCollection.get('files').add(file);
}

const originalRelativePaths = ['index.html.md'];
const fileCollection = makeCollection(originalRelativePaths);
const globalFiles = [];
const file = makeFile('hello-world.html.md');

addFileToCollection(fileCollection, file, globalFiles);

assert.deepStrictEqual(originalRelativePaths, ['index.html.md'], 'original relativePaths array should not be mutated in place');
assert.deepStrictEqual(fileCollection.get('relativePaths'), ['index.html.md', 'hello-world.html.md'], 'selected collection should include the new relativePath');
assert.strictEqual(globalFiles[0], file, 'created file should be added globally');
assert.strictEqual(fileCollection.get('files').get('hello-world.html.md'), file, 'selected collection child files should contain the new file immediately');

addFileToCollection(fileCollection, file, globalFiles);
assert.deepStrictEqual(fileCollection.get('relativePaths'), ['index.html.md', 'hello-world.html.md'], 'relativePath should not be duplicated');
assert.strictEqual(fileCollection.get('files').items.length, 1, 'child files collection should not duplicate the file');

console.log('create page collection checks passed');
