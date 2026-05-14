#!/usr/bin/env bash
set -euo pipefail

APP_VIEW="src/documents/scripts/views/app.js.coffee"
BASE_MODEL="src/documents/scripts/models/base.js.coffee"
FILE_MODEL="src/documents/scripts/models/file.js.coffee"
INDEX_VIEW="src/documents/index.html.coffee"
APP_STYLES="src/documents/styles/app.css.styl"

grep -Fq "'click .button-add-document': 'clickAddDocument'" "$APP_VIEW"
grep -Fq "'submit .page-add-form': 'submitDocument'" "$APP_VIEW"
grep -Fq "fillPageAddForm: ->" "$APP_VIEW"
grep -Fq '@$pageAddLayout.prop('\''disabled'\'', layouts.length <= 1)' "$APP_VIEW"
grep -Fq "{File} = require('../models/file')" "$APP_VIEW"
grep -Fq "file = new File {" "$APP_VIEW"
grep -Fq "file.sync {}, (err) =>" "$APP_VIEW"
grep -Fq "addFileToCollection: (fileCollection, file) ->" "$APP_VIEW"
grep -Fq "fileCollection.set('relativePaths', relativePaths)" "$APP_VIEW"
grep -Fq "fileCollection.get('files')?.add(file)" "$APP_VIEW"
grep -Fq "@addFileToCollection(fileCollection, file)" "$APP_VIEW"
grep -Fq "content += \"layout: \\\"#{layout}\\\"\\n\"  if layout" "$APP_VIEW"
grep -Fq "contentType: 'text/x-markdown'" "$APP_VIEW"

grep -Fq "delete modelOpts.method" "$BASE_MODEL"
grep -Fq "opts.model.sync modelOpts" "$BASE_MODEL"
grep -Fq "fileCollectionName = fileCollection?.get?('name') or file.get('collection') or 'database'" "$FILE_MODEL"
grep -Fq "return _.omit(super(), ['site', 'fileCollection'])" "$FILE_MODEL"
grep -Fq "if data.meta" "$FILE_MODEL"

grep -Fq "section '.page-add.modal.main.show-site'" "$INDEX_VIEW"
grep -Fq "form '.page-add-form'" "$INDEX_VIEW"
grep -Fq "div '.field.field-layout'" "$INDEX_VIEW"
grep -Fq "li '.button.button-add-document'" "$INDEX_VIEW"

grep -Fq ".page-add" "$APP_STYLES"

node tests/create_page_payload_check.js
node tests/create_page_collection_check.js

echo "create page static checks passed"
